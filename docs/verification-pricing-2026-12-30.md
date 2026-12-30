# Premium, AI credit packs and card creation — 30 December 2026

Work branch: `chore/bonde-deployment-setup` in Backend and Mobile.

## Approved catalog

| Product                     | Price      | Allowance                                        |
| --------------------------- | ---------- | ------------------------------------------------ |
| Monthly Premium             | NGN 2,000  | 20 credits per monthly billing period            |
| Annual Premium              | NGN 24,000 | 20 credits released per month, 240 over the year |
| Starter pack (`starter-10`) | NGN 1,000  | 10 purchased credits                             |
| 20-credit pack (`pack-20`)  | NGN 2,000  | 20 purchased credits                             |
| 30-credit pack (`pack-30`)  | NGN 3,000  | 30 purchased credits                             |
| New NGN Verve card          | NGN 500    | Total customer creation fee per card             |

The annual price and monthly credit-release cadence were explicitly confirmed by the user. The one-time verified-signup allowance remains 10 credits. Premium still permits up to 15 active cards. Purchased credits retain their existing expiry policy. Existing bank-transfer processing fees/VAT remain separately quoted; a base product price is not a promise of an all-inclusive bank-transfer total. Card creation retains its existing total-customer-fee treatment.

## Implementation and history

- Backend owns prices, grants and quotes. Mobile already renders the catalog and issuance fee received from the API; no hardcoded app-price substitution is needed.
- New-order DTO validation derives accepted product IDs from the catalog. The retired 50/60/70-credit packs cannot be purchased as new orders.
- Stale unpaid prices require a fresh reviewed offer; retries never silently reprice them. Existing successful receipts and credit balances remain snapshots.
- Existing subscription terms that no longer match the catalog require review instead of automatically renewing on altered terms. Already purchased annual periods retain monthly grants based on their stored allowance.
- Late, verified payments for previously opened checkouts are settled against their original order snapshot, including retired pack IDs.
- The NGN customer creation fee is fixed in application configuration at NGN 500; stale legacy environment values do not override it. New card proofs reject the previous NGN 1,000 quote.
- Mobile catalog, checkout, receipt, card-creation and responsive-layout fixtures are updated. Archived Figma references and historical audit evidence are preserved.

## Verification and release

The full Backend unit suite passed all 1,054 tests across 86 files, plus 3 worker and 54 tooling tests. Formatting, lint and TypeScript passed (the two existing lint warnings remain). The complete [Bonde CI gate 52734003189](https://github.com/Bonde-Technologies/Bonde-Backend/actions/runs/52734003189) passed for commit `dc421f3d4760275a9bde1cf5b7a0fa0c61c1e2d8`, including all 372 integration tests across 35 files, migration/schema comparison and the production build. Mobile pricing/card cases passed, and the final billing, hosted-checkout recovery and integration rerun passed all 45 tests after correcting an obsolete `pack-10` test route. Existing responsive coverage includes 320×568 with accessibility text. The first CI attempt passed 371 integration tests and failed the new historical-payment fixture because its fake Flutterwave ID was non-numeric. The fixture was corrected to the provider contract; the final complete run passed without disabling tests or weakening runtime validation. The slow duplicate local combined run was stopped after full CI success. Database-backed checks use the disposable local `bonde_pricing_20261230` database and fake providers, not hosted customer accounts.

These changes are local on the existing work branches and are not yet deployed. Existing staging APKs read the new catalog after the Backend is deployed; the already-delivered APK has not been rebuilt or relabelled. Mobile production signing and store distribution remain deferred.
