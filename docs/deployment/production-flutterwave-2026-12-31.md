# Production Flutterwave activation — 31 December 2026

Status: user confirms only the public key is currently available; waiting for a valid production V3 secret credential. Production redeployment and the requested production debug APK have not been performed.

## Verified findings

- The saved `production.FLUTTERWAVE_SECRET_KEY` is a public key, not the V3 server secret. A single read-only request to Flutterwave's official `/v3/banks/NG` endpoint returned HTTP 401. No payment, account creation or transfer was submitted. The prior description of this value as a live secret key was incorrect.
- Production remains configured with sandbox finance settings and `ALLOW_PRODUCTION_SANDBOX=true`. Replacing those flags in an in-memory candidate with live settings fails the existing deployment gate because staging and production share their database. The Auth project is also shared.
- Production points to the sandbox Sudo endpoint and shares its API key with staging. Live production card issuing is not verified.
- The running Backend has not been redeployed and continues to use its previous environment. The five Flutterwave Production environment records saved in the preceding task are not proof that the supplied public key can authenticate server requests.

## User decisions and remaining work

- Reuse the existing Supabase project; no new Supabase project was requested. Production/sandbox financial data isolation within that project still needs to be resolved before live activation. Sharing an Auth project is distinct from sharing live and sandbox ledger tables.
- Live Sudo credentials are unavailable; production card issuing should remain unavailable. Staging must retain its existing sandbox setup.
- Replace the public value in the private backend manifest with the matching live V3 server secret; never paste the key into chat or commit a populated manifest.
- Verify the corrected credential and production configuration, preserve staging, then redeploy and verify the Backend. No validation guard has been removed or weakened.
- After verified Backend completion, build a prod-flavor Android debug APK using `https://api.usebonde.com/api`. The local build script is prepared with version code `20261231` and a verification prerequisite. No APK has been produced yet.
- Mobile production signing and store distribution remain deferred. The requested test APK will use debug signing only.

Selected non-secret workspace evidence: `outputs/bonde-production-live-readiness-2026-12-31.json`, `outputs/bonde-production-flutterwave-key-preflight-2026-12-31.json` and `outputs/bonde-production-flutterwave-env-sync-2026-12-31.json`.

Credential source: [Flutterwave API-key guide](https://www.flutterwave.com/ug/support/my-account/getting-your-api-keys) and [server authentication documentation](https://developer.flutterwave.com/docs/authentication). This Backend integrates with V3 server authentication; the public key is not a substitute.
