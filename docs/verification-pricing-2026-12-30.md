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

The pricing changes are merged through staging to main on Bonde-Technologies and deployed in both Backend environments. Existing staging APKs read the new catalog from the deployed Backend; the already-delivered APK has not been rebuilt or relabelled. Mobile production signing and store distribution remain deferred.

## Deployment verification

- [x] Fast-forward Backend staging, then main to `f6dd1f3c0dc6b1823c6fe88ceaf42a24cc3b85fb`. Its application and test files match fully checked commit `dc421f3d4760275a9bde1cf5b7a0fa0c61c1e2d8`; only final audit documentation differs.
- [x] Fast-forward Mobile staging, then main to `761abf87409c75a904e765de5a1ced21db5afeb2`. These changes update pricing fixtures/audit evidence; installed application source is unchanged from the delivered APK.
- [x] Staging native Vercel deployment `dpl_6rkJ5CYNvRV5BDKwXJdZxYp5eNNN` is READY and serves the expected commit at `https://staging-api.usebonde.com`.
- [x] Main native Vercel deployment `dpl_CRvhTZ6jdMRJFpThu3DnLgWfNovQ` is READY and serves the same expected commit at `https://api.usebonde.com`.
- [x] Both public health endpoints return HTTP 200 with database and Redis up. Both authenticated machine-release identities match their intended deployment IDs and the pricing commit.
- [x] Trusted activation workflows succeeded with `{ scheduled: true }`: staging [52739442934](https://github.com/Bonde-Technologies/Bonde-Backend/actions/runs/52739442934), main [52739815437](https://github.com/Bonde-Technologies/Bonde-Backend/actions/runs/52739815437). Read-only Redis checks confirm each environment selects its own new deployment generation.
- [x] Execute the pricing catalog from the exact commit reported by each live release, and inspect its fixed NGN creation fee. Both match every value in the approved table above, including the annual cadence, three packs, NGN 500 creation fee and unchanged welcome allowance. The full HTTP pricing contracts passed in CI.
- [x] Confirm unauthenticated billing-catalog and finance-capability requests remain HTTP 401. No customer session was supplied: the live-price evidence is release/source verification paired with the complete CI API tests, not a live signed-in catalog or checkout test. No purchase, passcode change or customer-balance repair was performed.
- [x] Seven linked-site checks passed: both website domains retain the four approved wishlist fields, both API proxies are healthy, both Admin login pages load, and the apex remains an HTTP 308 redirect to www.

Both automatic post-push full CI gates also completed successfully on the exact deployed commit: staging [52739304219](https://github.com/Bonde-Technologies/Bonde-Backend/actions/runs/52739304219), main [52739677031](https://github.com/Bonde-Technologies/Bonde-Backend/actions/runs/52739677031). Every required check passed. The application/test tree is unchanged from the original successful pricing gate; the promoted tip adds its final audit documentation only.

Main retains the approved pre-release sandbox configuration. No environment settings or provider modes were changed. Bonde remains the default publishing destination; no pappycoder push was made. Final audit-only evidence remains on the existing work branches so the verified application release SHAs are unchanged.

Workspace evidence: `outputs/bonde-pricing-promotion-2026-12-30.json`, `outputs/bonde-pricing-staging-live-proof-2026-12-30.json`, `outputs/bonde-pricing-main-live-proof-2026-12-30.json`, `outputs/bonde-pricing-linked-sites-2026-12-30.json` and `outputs/bonde-pricing-update-2026-12-30.json`.
