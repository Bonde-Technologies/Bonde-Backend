import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { validateDeployment } from './env-vercel.mjs';
import { retiredPaymentVariables } from './payment-env.mjs';

export function buildNativeRelease(env, policy, run = spawnSync) {
  const target = env.VERCEL_ENV;
  const branch = env.VERCEL_GIT_COMMIT_REF;
  if (!['preview', 'production'].includes(target) ||
      branch !== (target === 'production' ? 'main' : 'staging'))
    throw new Error('Native releases require main/production or staging/preview');
  if (env.VERCEL_PROJECT_ID !== policy.project.id ||
      env.VERCEL_GIT_REPO_OWNER?.toLowerCase() !== 'bonde-technologies' ||
      env.VERCEL_GIT_REPO_SLUG?.toLowerCase() !== 'bonde-backend')
    throw new Error('Native release project or repository does not match');
  const retired = Object.keys(env).filter(key =>
    Object.hasOwn(retiredPaymentVariables, key) || /^(TERMII_|SAFE_?HAVEN_|PAYSTACK_)/.test(key));
  if (retired.length) throw new Error('Remove retired deployment settings: ' + retired.join(', '));
  const keys = new Set(['shared', 'preview', 'production'].flatMap(scope => Object.keys(policy[scope])));
  const manifest = {
    ...policy, shared: {}, preview: {}, production: {},
    [target]: Object.fromEntries([...keys].filter(key => env[key]?.trim()).map(key => [key, env[key]])),
  };
  validateDeployment(manifest, target);
  const build = run('pnpm', ['build'], { env, stdio: 'inherit' });
  if (build.status !== 0) throw new Error('Application build failed; migrations were not run');
  // Only committed migrations run, after a successful application build. Never reset or seed data.
  const migration = run(process.execPath, ['node_modules/prisma/build/index.js', 'migrate', 'deploy'], {
    env, stdio: 'inherit',
  });
  if (migration.status !== 0) throw new Error('Migration failed; deployment cannot proceed');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    buildNativeRelease(process.env, JSON.parse(readFileSync('.env.vercel.example.json', 'utf8')));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
