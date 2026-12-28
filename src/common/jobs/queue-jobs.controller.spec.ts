import { describe, expect, it, vi } from 'vitest';
import { QueueJobsController } from './queue-jobs.controller.js';

function fixture() {
  const jobs = { enabled: true, seed: vi.fn() };
  const config = {
    get: (key: string) =>
      key === 'finance'
        ? { jobToken: 'fixture-job-token' }
        : { generation: { deploymentId: 'dpl_current' }, commitSha: 'a'.repeat(40) },
  };
  return { jobs, controller: new QueueJobsController(config as never, jobs as never) };
}

describe('release queue activation', () => {
  it('requires the machine credential to read release identity', () => {
    const { controller } = fixture();
    expect(() => controller.release()).toThrow('Unauthorized');
    expect(() => controller.release('Bearer wrong')).toThrow('Unauthorized');
    expect(controller.release('Bearer fixture-job-token')).toEqual({
      deploymentId: 'dpl_current',
      commitSha: 'a'.repeat(40),
    });
  });
  it('rejects a release handoff race before touching the queue', async () => {
    const { controller, jobs } = fixture();
    await expect(
      controller.seed({ deploymentId: 'dpl_previous' }, 'Bearer fixture-job-token'),
    ).rejects.toThrow('Release changed');
    expect(jobs.seed).not.toHaveBeenCalled();
    await expect(
      controller.seed({ deploymentId: 'dpl_current' }, 'Bearer fixture-job-token'),
    ).resolves.toEqual({ scheduled: true });
    expect(jobs.seed).toHaveBeenCalledOnce();
  });
});
