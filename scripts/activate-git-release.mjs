import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const repository = 'Bonde-Technologies/Bonde-Backend';
const channels = {
  production: { branch: 'main', url: 'https://api.usebonde.com', token: 'BONDE_PRODUCTION_RELEASE_TOKEN' },
  preview: { branch: 'staging', url: 'https://staging-api.usebonde.com', token: 'BONDE_STAGING_RELEASE_TOKEN' },
};

export async function activateGitRelease(event, env, request = fetch) {
  if (event.repository?.full_name !== repository || event.sender?.login !== 'vercel[bot]' ||
      event.deployment?.creator?.login !== 'vercel[bot]' || event.deployment_status?.state !== 'success')
    return { skipped: true };
  const channel = channels[String(event.deployment.environment).toLowerCase()];
  if (!channel) return { skipped: true };
  const sha = event.deployment.sha;
  if (!/^[a-f0-9]{40}$/.test(sha || '')) throw new Error('Invalid deployment commit');
  const github = await request(`https://api.github.com/repos/${repository}/commits/${channel.branch}`, {
    headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json' },
    redirect: 'error', signal: AbortSignal.timeout(30000),
  });
  if (!github.ok) throw new Error('Cannot verify current release branch');
  if ((await github.json()).sha !== sha) return { skipped: true };
  const token = env[channel.token];
  if (!token || /[\r\n]/.test(token)) throw new Error('Release activation credential is missing');
  const options = {
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    redirect: 'error', signal: AbortSignal.timeout(30000),
  };
  // Credentials only go to committed, fixed Bonde hosts; event URLs are never fetched.
  const health = await request(`${channel.url}/api/health`, { ...options, method: 'GET' });
  if (!health.ok || (await health.json()).status !== 'ok') throw new Error('Published API is unhealthy');
  const identity = await request(`${channel.url}/api/jobs/release`, { ...options, method: 'GET' });
  if (!identity.ok) throw new Error('Cannot verify published release identity');
  const current = await identity.json();
  if (current.commitSha !== sha || !/^dpl_[a-zA-Z0-9]+$/.test(current.deploymentId || ''))
    throw new Error('Published API does not match the successful Git deployment');
  const result = await request(`${channel.url}/api/jobs/seed`, {
    ...options, method: 'POST', body: JSON.stringify({ deploymentId: current.deploymentId }),
  });
  if (!result.ok || (await result.json()).scheduled !== true)
    throw new Error('Queue activation failed; retry the current release');
  return { scheduled: true };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(await activateGitRelease(JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')), process.env));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
