# Signup, welcome AI credits and mobile Back — 30 December 2026

Work branch in Backend and Mobile: `chore/bonde-deployment-setup`.

## Confirmed gaps and implementation

- [x] A stale `/enter-passcode` route was exempt from onboarding redirects even when the session's server-confirmed `passcodeSet` was false. Such routes now lead to Create/Confirm. An unknown status shows the existing Home loading shell until resolved; it never guesses that a PIN exists.
- [x] Fresh-login passcode status failures could leave an unresolved authenticated session. Exhausted checks now clear the session as restoration already does. A malformed status payload is retried as an error rather than interpreted as “no passcode.” Existing passcodes are never reset or bypassed.
- [x] Welcome AI credits were initialized lazily by billing/chat. Email-verification/invite provisioning now initializes the existing credit ledger before its transaction completes, including when a wallet already exists. The current allowance remains 10 credits, once only. Existing grants and spent balances are preserved; billing/chat retain their existing lazy recovery for accounts without a credit ledger.
- [x] The mobile chat credit check no longer treats an absent or malformed balance as zero. It shows the existing retryable unavailable state and does not prompt a purchase based on an unconfirmed balance. A confirmed 10-credit grant enables chat.
- [x] Tab changes had no back history. Mobile now lets pushed routes, dialogs, sheets and existing screen PopScopes handle Back first, then unwinds visited tabs. Cold links return to safe parent screens; root tabs return Home without a replay loop. Home/entry roots require an explicit Exit confirmation. Android is informed that Flutter handles root Back, including when Navigator has no page to pop.
- [x] Navigation history is bounded, in memory and restricted to tab paths. It is cleared across account/lock epochs. No analytics, token, query string or personal data collection was added.

## Verification

- Backend auth/invite/billing unit regressions: 81 passed; the full unit suite also passed all 1,047 tests across 86 files.
- Backend worker/tooling checks: 3 worker tests and 54 environment/release/migration-tooling tests passed. Formatting, lint and TypeScript passed; lint retains the two existing warnings in finance events and chat media.
- Mobile router/session/status regression run: 121 passed, two pre-existing skips.
- Mobile passcode/auth/verification flow run: 128 passed.
- Real stateful shell Back test: passed.
- Mobile AI balance/chat regressions: 26 passed, including missing/invalid balance, confirmed welcome allowance and account-boundary checks.
- Final dispatcher tests include root predictive-back notification, dialogs before history, cold tabs without loops, account/lock boundaries and explicit exit at 320×568, 390×844 and 600×960 with 200% text.
- Focused database batch: 5 passed across signup-credit provisioning, real verification/login and missing-passcode status; the other 31 cases in those files were deselected by the focused test-name filter, not disabled in source. The credit tests cover a spendable grant before billing access, concurrent retries, existing-wallet recovery and preserving consumed credit.
- Backend database checks use the disposable local `bonde_signup_fix_20261230` database with fake identity/email/provider services. The schema/migration comparison reports no difference. No schema migration was added.
- Final Flutter analysis: no issues. The final dispatcher suite passed all 10 tests.
- Prisma client generation and a standalone Nest production build on Node 22 passed. An earlier combined `pnpm build` process was terminated; the direct supported-runtime compile completed successfully.
- The full `pnpm check` was attempted twice. The long combined processes were terminated with exit 143 before completion; the second attempt passed format/lint/TypeScript, the worker/tooling checks and all 1,047 unit tests before its broad database suite was interrupted. Do not present that entire gate as passed. The selected regression batch completed successfully.

## Release and account scope

No production/staging record, passcode, spent balance or provider account was changed. The specific reported accounts have not been identified, so their individual historical state is not asserted. The confirmed code gaps have regression coverage; this does not establish that a particular user's welcome allowance was never spent.

Changes are not merged or deployed as part of this fix. Mobile signing/distribution and live provider acceptance remain deferred. Bonde remains the default publishing destination; the earlier pappycoder sync was one-time only.
