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
- Earlier local combined `pnpm check` attempts were terminated with exit 143. This limitation is now superseded by the complete Bonde CI gate: [source PR run 52721003542](https://github.com/Bonde-Technologies/Bonde-Backend/actions/runs/52721003542) and [main-promotion run 52722450224](https://github.com/Bonde-Technologies/Bonde-Backend/actions/runs/52722450224) both passed every required job, including all 1,047 unit tests and all 365 integration tests across 35 files, migration comparison and build. No tests were disabled to obtain the full result.

## Backend release verification

- [x] Merge the checked fix into staging through [PR #3](https://github.com/Bonde-Technologies/Bonde-Backend/pull/3): `c649589ea5bcf6868b7f9ce1dee8731220ff37d3`.
- [x] Verify staging's native Vercel deployment `dpl_99Pq8nUfa9aV1cMR3t6o5hxEtGhz` serves that commit at `https://staging-api.usebonde.com`, with HTTP 200 health and database/Redis up.
- [x] Promote staging to main through [PR #4](https://github.com/Bonde-Technologies/Bonde-Backend/pull/4): `92ac7412ce8b94873bd5e873999b8c9c02b863a8`. Both merge trees match the fully checked application source.
- [x] Verify main's native Vercel deployment `dpl_6n3Rvp7EPMcTSgGGBqyq8NPZLyJJ` serves that commit at `https://api.usebonde.com`, with HTTP 200 health and database/Redis up.
- [x] Confirm both release-activation workflows succeeded: staging [52722122920](https://github.com/Bonde-Technologies/Bonde-Backend/actions/runs/52722122920), main [52723618809](https://github.com/Bonde-Technologies/Bonde-Backend/actions/runs/52723618809). Read-only Redis checks confirm each published deployment owns its correct queue generation.

Selected workspace evidence: `outputs/bonde-signup-full-backend-ci-2026-12-30.json`, `outputs/bonde-signup-main-promotion-ci-2026-12-30.json` and `outputs/bonde-signup-backend-live-proof-2026-12-30.json`.

## Mobile release verification

- [x] Full [Mobile CI run 52723194109](https://github.com/Bonde-Technologies/Bonde-Mobile/actions/runs/52723194109) passed: environment sync, code generation, clean analysis, 2,177 tests with two existing skips, three QA-isolation checks and the dev debug APK build.
- [x] Correct the stale 2FA login fixture exposed by the first full CI attempt. It now returns the actual boolean passcode-status contract and asserts the authenticated session/PIN status. The focused correction run passed 44 tests with two existing skips; no runtime validation was weakened.
- [x] Fast-forward staging, then main on Bonde-Technologies to the exact fully checked commit `7a8545219c9fc6342cfee2f767cc11b4d83858b4`, without forcing or changing the tested application tree.
- [x] Preserve Bonde as the publishing default and verify Actions remain disabled on all four manual-only pappycoder repositories. No pappycoder push was made for this release.

The deployed Backend main commit also passed [its automatic full CI run 52723468194](https://github.com/Bonde-Technologies/Bonde-Backend/actions/runs/52723468194). Final audit-only evidence is published on the existing work branches; application release SHAs above remain unchanged. Mobile branch-push checks run automatically, but no production signing, store upload or device distribution was requested or performed.

## Release and account scope

No hosted user passcode, spent balance or provider account was manually edited as a repair or test. Deployment advanced the release and its background-job generation. The specific reported accounts have not been identified, so their individual historical state is not asserted. The confirmed code gaps have regression coverage; this does not establish that a particular user's welcome allowance was never spent.

Backend fixes are merged into staging/main and deployed. Main retains the approved pre-release sandbox configuration. Mobile's corrected full CI passed, and its exact checked commit is now on staging/main. Production signing/distribution and live provider acceptance remain deferred. Bonde remains the default publishing destination; the earlier pappycoder sync was one-time only.
