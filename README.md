# GENUM Solutions — Remote app

Native Android app for the **control** half of GENUM Solutions: device discovery
and connection (Bluetooth, Wi-Fi, car hotspot), the control panel with its
per-project decks, the full-screen remote, per-robot preference profiles and the
fleet-side admin console.

This repository was split out of the original `genumsolutions-app` on
2026-12-06. The storefront half lives in
[`genumsolutions-shop`](https://github.com/genumsolutions/genumsolutions-shop).
Both new apps are independent natively-installed APKs that share **one** Supabase
project — they never call each other directly.

## Project status and direction (owner decision, 2026-12-07)

- `genumsolutions-app` is the **original, working, live** app (linked to the shared
  Supabase database and website). It is now the **reference implementation only**:
  no new development happens there.
- `genumsolutions-remote` and `genumsolutions-shop` were created **from the original
  app's source/UI** to split its functions into two parts, so each can be upgraded
  and released independently. They are **two new, different apps with their own new
  sources** — not branches, forks or views of the original.
- **This remote app is the active development target.** It owns its own version,
  `versionCode`, EAS project, APK and `release-remote.json`. Nothing is synced back to
  or from the original app or the shop app.
- The remote app keeps only control concerns (device link, control panel/decks,
  remote, robot profiles, fleet admin). Storefront/catalogue/orders code belongs to
  the shop app and is not developed here.

> The shared-looking files under `mobile/src` (context, admin console, auth spine) are
> a **snapshot copy made at split time**, kept so this repo builds standalone. They are
> now owned by this repo; edit them here.

### Known device-testing blocker (2026-12-07)

The published `genum-solutions-remote-5.1.0.apk` is **not this app**. Its
`AndroidManifest.xml` declares `com.genumsolutions.app` / versionName `5.0.1` — the
original all-in-one build — so Android offers it as an **update of the original app**
and keeps the original icon. The remote source identity is already correct
(`com.genumsolutions.remote`, version 5.1.0, build 103) and `assets/icon.png` is a
distinct remote icon; the fault is the uploaded artifact, not app.json.

- Rebuild the APK from this repo and publish it; it will install as a separate app.
- `scripts/upload-release.mjs` now runs `scripts/apk-identity.mjs` first and **refuses
to upload** any APK whose manifest package/versionName does not match `app.json`
(including the original `com.genumsolutions.app` package).
- The website's `/app` page no longer offers a remote download until the corrected
build 103 is in the bucket.
- Device testing (fresh install, separate icon, Bluetooth/Wi-Fi control) remains
the release gate for this app.

| | |
| --- | --- |
| App name | GENUM Solutions Remote |
| Expo slug / scheme | `genum-solutions-remote` / `genumsolutionsremote://` |
| Android package | `com.genumsolutions.remote` |
| Repo layout | `mobile/` (Expo app) + `.github/workflows/release.yml` |
| Backend | shared Supabase project `jxgmbodzkmxanuwfaqxo` (same schema as the website) |
| Release artefacts | `app-releases/genum-solutions-remote-latest.apk`, `genum-solutions-remote-<version>.apk`, `release-remote.json` |

## What lives here

```
mobile/
  App.tsx                     app shell + deep links (remote scheme), analytics
  src/navigation/             MainTabPager (Home / Control / Menu),
                              RootNavigator (control stack), types
  src/screens/                RemoteHome (new landing page), Tools, RemoteControl,
                              DeviceSetup, DeviceConnection, UserPreferences,
                              OpenTools, Menu, Account, About, Contact, Legal,
                              Admin, Update
  src/components/tools/**     control subsystem: decks, connection, telemetry,
                              garage, PID modal, OLED display
  src/services/               ble, wifi, spp, car protocol/profile/mode, robot
                              settings, device registry + shared spine
  src/transports/**           link manager, command envelopes, adapters
  src/config/                 roboCarCatalog, admin scope, update, push, company
```

Control-only admin scope is declared in `mobile/src/config/adminScope.ts`
(Dashboard, Users, Projects; Users sections = Users, Robot Profiles, Logs — which
include robot profiles, crash reports, app logs and user activity). The admin
console (`AdminScreen.tsx`, `adminService.ts`) is a local copy taken from the
original app at split time; the shop-only panels it contains are dormant because
the scope renders only the three tabs above. Splitting those dormant panels out is
tracked as follow-up work, not a dependency on any other repo.

## Run

```bash
cd mobile
npm install
npm run android      # or: npx expo start
npm run typecheck
npm test
```

A physical Android device is required for real BLE/SPP work. `mobile/.env.local`
(gitignored) supplies `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`
and the Google client ids for local runs; CI reads the same values from secrets.

## Release

Pushing to `main` with native-affecting changes (`app.json`, `package.json`,
`plugins/**`) runs `.github/workflows/release.yml`: prebuild → signed
`assembleRelease` → upload APK + manifest to Supabase. All repository secrets
are already configured (`SUPABASE_*`, `ANDROID_KEYSTORE_B64`, `STORE_PASSWORD`,
`KEY_ALIAS`, `KEY_PASSWORD`, `EXPO_PUBLIC_*`, `EXPO_TOKEN`).

## Not configured yet

- **Google sign-in client ids** — the secrets currently hold the original app's
  client ids. Create a dedicated Android + Web OAuth client for
  `com.genumsolutions.remote` and replace `EXPO_PUBLIC_GOOGLE_*` (and the
  `androidClientId` in `app.json`) before a public release.
- **OTA / EAS** — `expo-updates` is still a dependency and APK self-updates work
  through the manifest above, but the EAS project was intentionally left out of
  `app.json`. Run `npx eas init` in `mobile/` and paste the returned `projectId`,
  `updates.url` and `runtimeVersion` back in to enable OTA hot-patches.
- **Remote-home copy** — `RemoteHomeScreen.tsx` is new (the original app's Home
  tab is the storefront home). Adjust the wording in that one file if needed.

See [`docs/SPLIT-2026-12-06.md`](docs/SPLIT-2026-12-06.md) for the full split map
and merge-back rules.
