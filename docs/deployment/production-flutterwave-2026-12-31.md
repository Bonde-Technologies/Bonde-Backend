# Production Flutterwave activation — 31 December 2026

Status: corrected live V3 secret authenticated with HTTP 200 and synced to Vercel Production. Live Backend activation remains pending financial-data isolation. The explicitly requested production-target debug APK is built and verified against the current healthy production URL; it does not activate live Backend payments.

## Initial findings before credential correction

- The saved `production.FLUTTERWAVE_SECRET_KEY` is a public key, not the V3 server secret. A single read-only request to Flutterwave's official `/v3/banks/NG` endpoint returned HTTP 401. No payment, account creation or transfer was submitted. The prior description of this value as a live secret key was incorrect.
- Production remains configured with sandbox finance settings and `ALLOW_PRODUCTION_SANDBOX=true`. Replacing those flags in an in-memory candidate with live settings fails the existing deployment gate because staging and production share their database. The Auth project is also shared.
- Production points to the sandbox Sudo endpoint and shares its API key with staging. Live production card issuing is not verified.
- The running Backend has not been redeployed and continues to use its previous environment. The five Flutterwave Production environment records saved in the preceding task are not proof that the supplied public key can authenticate server requests.

## Initial decisions and plan (updated below)

- Reuse the existing Supabase project; no new Supabase project was requested. Production/sandbox financial data isolation within that project still needs to be resolved before live activation. Sharing an Auth project is distinct from sharing live and sandbox ledger tables.
- Live Sudo credentials are unavailable; production card issuing should remain unavailable. Staging must retain its existing sandbox setup.
- Replace the public value in the private backend manifest with the matching live V3 server secret; never paste the key into chat or commit a populated manifest.
- Verify the corrected credential and production configuration, preserve staging, then redeploy and verify the Backend. No validation guard has been removed or weakened.
- After verified Backend completion, build a prod-flavor Android debug APK using `https://api.usebonde.com/api`. The local build script is prepared with version code `20261231` and a verification prerequisite. No APK has been produced yet.
- Mobile production signing and store distribution remain deferred. The requested test APK will use debug signing only.

Selected non-secret workspace evidence: `outputs/bonde-production-live-readiness-2026-12-31.json`, `outputs/bonde-production-flutterwave-key-preflight-2026-12-31.json` and `outputs/bonde-production-flutterwave-env-sync-2026-12-31.json`.

Credential source: [Flutterwave API-key guide](https://www.flutterwave.com/ug/support/my-account/getting-your-api-keys) and [server authentication documentation](https://developer.flutterwave.com/docs/authentication). This Backend integrates with V3 server authentication; the public key is not a substitute.

## Corrected key and production debug build follow-up

- The user replaced the public credential with a correctly formatted live V3 server secret. A new read-only `/v3/banks/NG` request returned HTTP 200 and provider success. The historical 401 above is superseded for the corrected credential.
- Only `FLUTTERWAVE_SECRET_KEY` was updated in Vercel Production. Before/after metadata checks confirmed staging and all unrelated records remained unchanged. No secret values were logged or committed.
- An in-memory candidate with live finance mode and the sandbox exception disabled still fails the deployment gate: production uses the same database as staging. No environment flags or isolation checks were changed to bypass this. The existing Backend deployment remains unchanged.
- The user's renewed request for an APK was fulfilled as a **production-target debug build** (`com.bonde`, flavor `prod`, version code `20261231`, API `https://api.usebonde.com/api`). This is a test artifact for the existing production endpoint, not a claim that live financial activation is complete.
- Production card issuing remains part of the pending live setup and must be unavailable without approved live Sudo credentials. No live issuing configuration has been activated. Production signing and store distribution remain deferred.

## Verified production-target debug APK

- Source: Mobile main `761abf87409c75a904e765de5a1ced21db5afeb2`, Flutter 3.44.1, prod flavor, debug build; package `com.bonde`, version code `20261231`.
- Artifact: `outputs/android-production-debug-2026-12-31/bonde-production-debug-2026-12-31.apk` (183,669,534 bytes).
- SHA-256: `d15e4bf12c011e35972049c1d247d21b1549faf8b5f7713ca1e9749d776715a8`.
- APK inspection verified the package/version, Android Debug signature, compiled `API_URL=https://api.usebonde.com/api`, compiled `APP_FLAVOR_NAME=prod`, and ARM64/ARMv7/x86_64 libraries. The bundled env contains only the four public mobile configuration keys; the Flutterwave secret is not bundled.
- Application/session-lock overrides were not enabled. The original bundled env and work branch were restored; application source is unchanged. No physical-device acceptance or live checkout was performed.
- The backend was not redeployed: live/sandbox financial-data isolation remains unresolved in the shared Supabase project. No production live activation is claimed by this APK build.
