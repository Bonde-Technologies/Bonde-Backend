import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildNativeRelease } from './vercel-build.mjs';
import { activateGitRelease } from './activate-git-release.mjs';

const sha = 'a'.repeat(40);
function fixture() {
  const env = {
    VERCEL_ENV: 'preview', VERCEL_GIT_COMMIT_REF: 'staging', VERCEL_PROJECT_ID: 'project',
    VERCEL_GIT_REPO_OWNER: 'Bonde-Technologies', VERCEL_GIT_REPO_SLUG: 'Bonde-Backend',
    DATABASE_URL: 'postgresql://user:fixture@db.sandbox.supabase.co/postgres',
    DIRECT_URL: 'postgresql://user:fixture@db.sandbox.supabase.co/postgres',
    SUPABASE_URL: 'https://sandbox.supabase.co',
  };
  const policy = {
    version: 1, project: { id: 'project', kind: 'backend' },
    required: ['DATABASE_URL', 'DIRECT_URL', 'SUPABASE_URL'], shared: {}, production: {},
    preview: { DATABASE_URL: '', DIRECT_URL: '', SUPABASE_URL: '' },
  };
  const event = {
    repository: { full_name: 'Bonde-Technologies/Bonde-Backend' }, sender: { login: 'vercel[bot]' },
    deployment: { creator: { login: 'vercel[bot]' }, sha, environment: 'Preview' },
    deployment_status: { state: 'success', target_url: 'https://untrusted.invalid' },
  };
  return { env, policy, event };
}

test('native release validates branch, project, environment and retired names before building', () => {
  const { env, policy } = fixture();
  let calls = 0;
  const run = () => { calls++; return { status: 0 }; };
  for (const override of [
    { VERCEL_GIT_COMMIT_REF: 'feature' }, { VERCEL_ENV: 'production' },
    { VERCEL_PROJECT_ID: 'other' }, { VERCEL_GIT_REPO_OWNER: 'other' },
    { TERMII_API_KEY: 'retired-fixture' }, { FINANCE_ENABLED: 'true' }, { DIRECT_URL: '' },
  ]) assert.throws(() => buildNativeRelease({ ...env, ...override }, policy, run));
  assert.equal(calls, 0);
});

test('failed application builds never migrate; migration failures block release', () => {
  const { env, policy } = fixture();
  const calls = [];
  assert.throws(() => buildNativeRelease(env, policy, (...args) => {
    calls.push(args); return { status: 1 };
  }), /migrations were not run/);
  assert.equal(calls.length, 1);
  assert.throws(() => buildNativeRelease(env, policy, (command, args) => {
    calls.push([command, args]); return { status: command === 'pnpm' ? 0 : 1 };
  }), /Migration failed/);
  assert.deepEqual(calls.at(-1)[1], ['node_modules/prisma/build/index.js', 'migrate', 'deploy']);
});

test('successful native build applies committed migrations only after compiling', () => {
  const { env, policy } = fixture();
  const calls = [];
  buildNativeRelease(env, policy, (command, args) => { calls.push([command, args]); return { status: 0 }; });
  assert.deepEqual(calls.map(([, args]) => args), [['build'], ['node_modules/prisma/build/index.js', 'migrate', 'deploy']]);
});

test('release events from other senders, repositories or unsuccessful deployments do nothing', async () => {
  const { event } = fixture();
  for (const override of [
    { sender: { login: 'someone' } }, { repository: { full_name: 'other/repo' } },
    { deployment_status: { state: 'failure' } },
    { deployment: { ...event.deployment, creator: { login: 'someone' } } },
  ]) assert.deepEqual(await activateGitRelease({ ...event, ...override }, {}, () => assert.fail('No requests allowed')), { skipped: true });
});

function transport(overrides = {}) {
  const calls = [];
  const response = (body, ok = true) => ({ ok, json: async () => body });
  return { calls, request: async (url, options) => {
    calls.push([url, options]);
    assert.equal(options.redirect, 'error');
    if (url.startsWith('https://api.github.com/')) return response({ sha: overrides.branchSha || sha });
    assert.equal(new URL(url).hostname, 'staging-api.usebonde.com');
    assert.equal(options.headers.Authorization, 'Bearer fixture-job-token');
    if (url.endsWith('/health')) return response({ status: 'ok' }, overrides.healthy !== false);
    if (url.endsWith('/release')) return response({ commitSha: overrides.releaseSha || sha, deploymentId: 'dpl_current' });
    assert.deepEqual(JSON.parse(options.body), { deploymentId: 'dpl_current' });
    return response({ scheduled: true }, overrides.seeded !== false);
  } };
}

test('queue activation ignores event URLs and binds seeding to the healthy published deployment', async () => {
  const { event } = fixture(); const { calls, request } = transport();
  assert.deepEqual(await activateGitRelease(event, { BONDE_STAGING_RELEASE_TOKEN: 'fixture-job-token' }, request), { scheduled: true });
  assert.equal(calls.length, 4);
  assert.ok(calls.every(([url]) => !url.includes('untrusted')));
});

test('stale branch events never send job credentials; wrong or unhealthy published releases never seed', async () => {
  const { event } = fixture();
  const stale = transport({ branchSha: 'b'.repeat(40) });
  assert.deepEqual(await activateGitRelease(event, {}, stale.request), { skipped: true });
  assert.equal(stale.calls.length, 1);
  for (const override of [{ healthy: false }, { releaseSha: 'b'.repeat(40) }, { seeded: false }]) {
    const { request } = transport(override);
    await assert.rejects(activateGitRelease(event, { BONDE_STAGING_RELEASE_TOKEN: 'fixture-job-token' }, request));
  }
});
