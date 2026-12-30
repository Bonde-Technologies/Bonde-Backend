import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { UserProvisioningService } from '../src/modules/auth/services/user-provisioning.service.js';
import { AiCreditsService } from '../src/modules/billing/ai-credits.service.js';
import { WELCOME_CREDITS } from '../src/modules/billing/billing.catalog.js';
import {
  bootE2EApp,
  SEED_USER_ID,
  SEED_OTHER_ID,
  seedBaseFixtures,
  truncateAll,
  type BootedE2EApp,
} from './e2e-app.js';

describe('signup welcome-credit provisioning', () => {
  let ctx: BootedE2EApp;
  beforeEach(async () => {
    ctx = await bootE2EApp();
    await truncateAll(ctx.prisma);
    await seedBaseFixtures(ctx.prisma);
  });
  afterEach(async () => {
    await ctx?.close();
  });

  it('creates a real spendable welcome grant before provisioning returns', async () => {
    await ctx.app.get(UserProvisioningService).provision(SEED_OTHER_ID);
    const account = await ctx.prisma.aiCreditAccount.findUniqueOrThrow({
      where: { userId: SEED_OTHER_ID },
    });
    expect(account).toMatchObject({ welcomeRemaining: WELCOME_CREDITS, ledgerInitialized: true });
    expect(await ctx.prisma.aiCreditGrant.findMany({ where: { userId: SEED_OTHER_ID } })).toEqual([
      expect.objectContaining({
        source: 'WELCOME',
        units: WELCOME_CREDITS,
        remaining: WELCOME_CREDITS,
      }),
    ]);
    expect(
      await ctx.prisma.aiCreditEntry.count({ where: { userId: SEED_OTHER_ID, kind: 'GRANT' } }),
    ).toBe(1);
    expect(await ctx.prisma.passcode.findUnique({ where: { userId: SEED_OTHER_ID } })).toBeNull();
  });

  it('repairs an existing wallet missing credits, without duplicate grants under concurrency', async () => {
    const provision = ctx.app.get(UserProvisioningService);
    await Promise.all(Array.from({ length: 4 }, () => provision.provision(SEED_USER_ID)));
    expect(
      await ctx.prisma.aiCreditGrant.count({ where: { userId: SEED_USER_ID, source: 'WELCOME' } }),
    ).toBe(1);
    expect(
      await ctx.prisma.aiCreditAccount.findUnique({ where: { userId: SEED_USER_ID } }),
    ).toMatchObject({ welcomeRemaining: WELCOME_CREDITS });
  });

  it('never refills a used welcome allowance when verification is retried', async () => {
    const provision = ctx.app.get(UserProvisioningService);
    const credits = ctx.app.get(AiCreditsService);
    await provision.provision(SEED_USER_ID);
    await ctx.prisma.$transaction(async (tx) => {
      await credits.lock(tx, SEED_USER_ID);
      const grant = await credits.reserve(tx, SEED_USER_ID, 'signup-credit-test');
      await credits.finish(tx, SEED_USER_ID, grant, 'signup-credit-test', true);
    });
    await provision.provision(SEED_USER_ID);
    expect(
      await ctx.prisma.aiCreditAccount.findUnique({ where: { userId: SEED_USER_ID } }),
    ).toMatchObject({ welcomeRemaining: WELCOME_CREDITS - 1 });
    expect(
      await ctx.prisma.aiCreditGrant.count({ where: { userId: SEED_USER_ID, source: 'WELCOME' } }),
    ).toBe(1);
  });
});
