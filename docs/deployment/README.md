# Bonde deployment handoff — 28 December 2026

This is the single cross-project rollout checklist. Backend, Admin and Web have native Bonde Vercel deployments for `main` and `staging`. Main remains the explicitly approved **pre-release sandbox**, not a live financial-production launch. All seven public domains now resolve to the verified Bonde project deployments. The live website remains in waitlist mode with the approved form unchanged.

## Publishing and repository ownership

- The four public `Bonde-Technologies/Bonde-*` repositories are the canonical publishing sources.
- In each workspace repository, `origin` and the GitHub CLI default point to Bonde-Technologies. Normal pushes publish to Bonde only. The `bonde` remote is retained as an alias.
- The separate `pappycoder` remote preserves the original repository for explicit manual pushes. There is no dual push or automatic replication back to pappycoder. The last synchronized original history remains intact.
- GitHub Actions is disabled at repository level for all four pappycoder originals. Existing active runs are inventoried/cancelled; Bonde Actions remains enabled.
- The obsolete `VERCEL_AUTO_DEPLOY` Actions deployment job is explicitly disabled in Backend/Admin/Web on both owners. Native Vercel Git is the publisher; the scoped Backend queue-activation workflow remains separate.
- When cloning elsewhere, configure `origin` to the Bonde repository and add the original as `pappycoder` only if manual backup pushes are wanted. Local remote settings are not transported by a Git clone.

## Completed configuration

- [x] Preserve originals and publish reviewed main/staging histories under the public Bonde organization.
- [x] Review credential-scanner findings before publishing. Findings were fixtures, documentation, audit digests/viewport labels and public Firebase client configuration; no unresolved credential finding remained. No populated env manifest or signing container was published.
- [x] Link the existing Backend/Admin/Web projects to the correct Bonde repositories; production branch is `main`, Preview branch is `staging`.
- [x] Correct stale local project/team references. Only the configured Bonde source and main/staging environment pair may build; original pappycoder pushes are skipped by Vercel.
- [x] Sync and verify all nonempty scoped settings: Backend 85, Admin 4, Web 16. Empty settings never delete remote values. Preserve encryption/auth credentials and the approved sandbox exception/shared staging Supabase.
- [x] Remove the explicitly approved 50 retired backend records across 25 names. Current startup-forbidden names are absent from the Bonde project.
- [x] Keep the approved wishlist form unchanged and hosted `NEXT_PUBLIC_SITE_MODE=waitlist`. Keep the existing landing-mode switch. Scope Preview canonical URL to `https://staging.usebonde.com`.
- [x] Configure Mobile's public staging/main API settings and restricted GitHub build environments. No Mobile Vercel project, production signing or store distribution is enabled.
- [x] Keep locked dependency installs including compiler dependencies. Validate Backend source/project/branch/environment before building, then apply only committed Prisma migrations after successful compilation. Never reset/seed application data as a build step.
- [x] Enable Backend Fluid Compute in tracked configuration and the existing Hobby project, preserving the 300-second function limits without a plan upgrade. The two initial pre-build snapshots hit the legacy 60-second limit; a fresh native commit succeeded after project enablement.
- [x] Enable native GitHub deployment records and commit statuses. Actual Vercel Preview records identify `vercel[bot]` and the deployed SHA. Repository-dispatch events remain disabled.
- [x] Configure the approved two existing job tokens as encrypted GitHub secrets for scoped release activation. Never store a Vercel account token in this workflow.
- [x] Promote setup through staging to main in all four Bonde repositories. Originals were synchronized before the later Bonde-only publishing preference; subsequent audit updates publish only to Bonde.
- [x] Verify protected Bonde main candidates: Backend health returns 200 with database/Redis up; Admin login returns 200; Web returns 200 with the approved four-field waitlist form.
- [x] Verify the Backend machine-authenticated release identity matches its owned deployment and commit in both environments.

## Verification evidence

- Backend local quality gate: 1,045 unit tests, 362 DB-backed e2e tests, migration/schema comparison and build passed. Two new release-controller authorization/race tests also passed.
- Backend tooling: 54 tests passed, including native build/migration ordering, source restrictions and deployment-bound activation.
- Admin and Web tooling: 17 tests each passed; Mobile tooling: 16 passed. Lint and TypeScript checks passed.
- Web production builds passed in both modes. All 34 HTTP boundary/app-link tests passed against isolated production servers. The approved form and shared-input SHA-256 baselines match unchanged source files.
- Admin's public CI/native builds passed. Its local build encountered Google Fonts connectivity, without requiring a font/UI change.
- The first staging activation preceded the main helper's bootstrap promotion and failed because the helper did not yet exist on main. Main now contains the helper. After the domain handoff, both current release workflows were rerun successfully (attempt 2); each returned `{ scheduled: true }` against its matching published release identity.
- GitHub quality runs may remain queued; local checks and successful native build/health evidence were used under the authorized CI bypass. No claim is made that every GitHub run is green.

Observed healthy candidates before the final audit-only commit (deployment URLs retain Vercel protection):

| App     | Main sandbox                                     | Staging                                          |
| ------- | ------------------------------------------------ | ------------------------------------------------ |
| Backend | https://bonde-backend-3qjc2kawf-bonde.vercel.app | https://bonde-backend-zkpzseh97-bonde.vercel.app |
| Admin   | https://bonde-admin-ak0f1q2iy-bonde.vercel.app   | https://bonde-admin-3k092bzzd-bonde.vercel.app   |
| Web     | https://bonde-nvtyxd4zh-bonde.vercel.app         | https://bonde-ezwo38k9b-bonde.vercel.app         |

Final audit/publishing-preference commits trigger normal native releases too; subsequent smoke results are recorded in the workspace handoff report. Application UI and approved form source are unchanged by those documentation commits.

## Completed domain handoff

- [x] Confirm the CLI is `usebonde-1679` in the Bonde team and all seven supplied TXT ownership values are visible in public DNS. All seven domains are verified on the intended Bonde projects.
- [x] Verify Backend aliases: `api.usebonde.com` → main (`dpl_Gz5aKA8DqwJPHfLvzzAxQhengrth`); `staging-api.usebonde.com` → staging (`dpl_4PPqeiXYJqjCp1D5Cb99Ydc4698K`). Both authenticated release identities match canonical branch head `5f90264cd36c3e0657f53291a942d35e9a927b59`.
- [x] Verify Admin aliases: `admin.usebonde.com` → main; `staging-admin.usebonde.com` → staging. Both return their own login UI over public HTTPS.
- [x] Verify Web aliases: `www.usebonde.com` → main; `staging.usebonde.com` → staging. Both return the approved first-name, last-name, email and phone form. Preserve the apex `usebonde.com` → `https://www.usebonde.com/` HTTP 308 redirect.
- [x] Apply the user's explicit approval for domain-specific Vercel protection exceptions on the three staging custom domains. Standard protection remains enabled on all three projects; generated preview hosts still redirect to Vercel authentication. API machine endpoints and Admin application authentication remain enforced. The automatic approval review initially blocked the persistent access change; it was applied only after explicit approval for all three domains.
- [x] Verify both API health endpoints return 200 with database and Redis up; website `/api/health` rewrites reach the backend in both environments.
- [x] Complete 33 read-only HTTP routing checks: all eight approved app-link fallback paths in each website environment; unsupported app paths and unsigned association files remain 404; unauthenticated machine-release endpoints remain 401; generated preview hosts remain protected. Privacy and Terms pages return 200. No signup, contact, payment, OTP or KYC submission was used as a test.
- [x] Rerun both trusted native-release activation jobs against the now-published domains. [Run 52275709382](https://github.com/Bonde-Technologies/Bonde-Backend/actions/runs/52275709382) and [run 52275833848](https://github.com/Bonde-Technologies/Bonde-Backend/actions/runs/52275833848) succeeded on attempt 2; both logged `{ scheduled: true }`, rather than skipping the event.
- [x] Read back both Bonde Redis queue-generation keys and confirm they select the intended main/staging deployment IDs after activation. This is a read-only release-ownership check, not proof that legacy queues are empty.
- [x] At handoff, old pappy7 projects were left intact. The user subsequently reported deleting them; see the post-deletion check below. Legacy queue drain was not established. No nameserver, mail or routing record was edited by this agent.

Workspace evidence: `outputs/bonde-domain-handoff-current-proof.json`, `outputs/bonde-staging-domain-access-2026-12-28.json`, `outputs/bonde-public-domain-smoke-2026-12-28.json`, `outputs/bonde-domain-routing-checks-2026-12-28.json`, and `outputs/bonde-published-release-identity-2026-12-28.json`. These are selected non-secret observations, not credential exports. Deployment manifests and approved form source were not changed.

## Still deferred by instruction

Mobile signing/store distribution, signing-fingerprint/Apple association verification, and provider/native acceptance requiring disposable test accounts remain deferred. No live payment, OTP, KYC submission or store release was performed. A future live-production launch requires separate production database/Auth and approved live-provider configuration rather than the current sandbox exception.

## Historical source CLI handoff checkpoint (superseded by completed handoff above)

The pappy7 CLI login was verified as an owner of `team_0jut92AALNiWfkGQhJHoALVQ`. The three original Bonde projects and all seven verified project-domain assignments were backed up. `usebonde.com` is not visible in that team’s apex-domain inventory. The atomic staging API move was rejected with `Project not found (404)` because the destination Bonde project is unavailable in this CLI scope; the original assignment remains intact and the live wishlist still returns 200. No old project or domain was deleted.

The next route is DNS ownership verification: add the seven supplied Bonde TXT values alongside the existing `_vercel` records, preserving all routing, mail and nameserver settings. The workspace CSV is `outputs/bonde-namecheap-verification-records-2026-12-28.csv`. Then restore CLI access to the Bonde account to verify and assign its existing project domains. Preserve the original apex `usebonde.com` → `www.usebonde.com` HTTP 308 redirect during reassignment.

Audit-only updates remain on `chore/bonde-deployment-setup`; the verified main/staging application release commits remain unchanged. Canonical publishing is Bonde only.

## Post-deletion verification — 28 December 2026

The user reported deleting the old pappy7 projects. Fresh read-only checks confirm all six Bonde releases remain READY. All nine HTTP checks passed: both API health endpoints report database and Redis up; both Admin login pages load; both website domains retain all four approved wishlist fields; both website API proxies are healthy; the apex redirect remains HTTP 308 to www. Both authenticated published release identities match the active Bonde Redis queue-generation deployment IDs. No application release or environment setting was changed.

These observations confirm current Bonde availability and release ownership. They do not establish whether unfinished work existed in the deleted projects or whether all historical jobs completed. Main remains pre-release sandbox; mobile signing and distribution remain deferred. Selected evidence is in the three workspace `outputs/bonde-post-pappy7-deletion-*-2026-12-28.json` files.

## Signup recovery release — 30 December 2026

The welcome-credit provisioning fix passed the complete Backend quality gate, including 1,047 unit tests and all 365 integration tests. It was merged through staging (`c649589ea5bcf6868b7f9ce1dee8731220ff37d3`) to main (`92ac7412ce8b94873bd5e873999b8c9c02b863a8`). Both native Vercel releases are healthy with database and Redis up, and both successful release-activation workflows select the matching deployment generation. The deployed main commit also passed its automatic full CI run.

The website and Admin smoke checks remain healthy, including the unchanged approved wishlist form and apex redirect. No environment settings, production-provider modes or signing configuration were changed. See the [cross-project signup recovery checklist](../verification-signup-recovery-2026-12-30.md) for exact CI runs, release identities and Mobile verification. Main remains pre-release sandbox; Mobile production signing and distribution remain deferred.

## Pricing release — 30 December 2026

Backend staging and main now serve `f6dd1f3c0dc6b1823c6fe88ceaf42a24cc3b85fb`; Mobile staging and main contain the matching pricing-fixture/audit updates at `761abf87409c75a904e765de5a1ced21db5afeb2`. The complete checked pricing source passed 1,054 unit tests and all 372 integration tests. Both native Backend deployments are READY, both health endpoints report database and Redis up, and successful release activations select each matching queue generation. The pricing catalog and fixed card fee at the served commit match the approved values. The website/Admin smoke checks and unchanged approved wishlist fields passed. See the [pricing release audit](../verification-pricing-2026-12-30.md) for source/CI linkage, exact deployments, verification scope and evidence. Main remains pre-release sandbox; no Mobile production signing or store distribution was performed.

Both automatic pricing post-push full CI gates passed on the deployed commit: staging [52739304219](https://github.com/Bonde-Technologies/Bonde-Backend/actions/runs/52739304219) and main [52739677031](https://github.com/Bonde-Technologies/Bonde-Backend/actions/runs/52739677031).

## Production Flutterwave activation — 31 December 2026

The corrected live V3 secret now passes read-only authentication (HTTP 200) and is synced to Vercel Production. Staging and unrelated records remain unchanged. Live activation still requires financial-data isolation inside the shared Supabase project; the deployment gate remains intact and the current healthy Backend has not been redeployed. A production-target debug APK has been built and verified for the existing production URL, without implying live payment activation. Reuse of the current Supabase project and unavailable live Sudo issuing are recorded. See the [production activation audit](production-flutterwave-2026-12-31.md). Production signing and store distribution remain deferred.
