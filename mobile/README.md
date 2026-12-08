# GENUM Solutions Remote — Mobile App

Expo SDK 58 / React Native 0.88.1 (TypeScript) Android app for **GENUM SOLUTIONS PVT. LTD.**
(`com.genumsolutions.remote`). The app is **fully native with its own UI/UX** — it is NOT a
WebView mirror of the website. There is no WebView and no `WEBSITE_URL`; the app and the
website share ONLY the Supabase database (`products`, `services`, `carts`, `orders`,
`profiles`, `robo_car_modes`, `push_tokens`, `company_info`, `site_content`,
`customer_messages`).

- **Navigation:** `@react-navigation` bottom tabs (Home / Shop / Cart / Account) +
  native-stack screens (ProductDetail, Checkout, OrderSuccess, Services, Projects,
  Contact, About, Tools). See `src/navigation/RootNavigator.tsx` + `src/navigation/types.ts`.
- **State:** `src/context/AppContext.tsx` holds auth + cart. Native Supabase auth via
  `src/services/authService.ts` (email/password, Google, reset). Session persisted in
  SecureStore.
- **Data layer:** `src/services/` (`productService`, `serviceService`, `cartService`,
  `orderService`, `projectService`) read the shared tables with the anon key (RLS allows
  public SELECT).
- **Styling:** NativeWind (`global.css`) + theme tokens in `tailwind.config.js` (mirrors
  the website's `genumsolutions-website/tailwind.config.ts` navy/ink/gold palette).
- **Config:** `src/config/` has `site.ts` (`APP_VERSION` only), `company.ts` (offline
  fallback for `company_info`), `supabase.ts`, `update.ts` (APK/manifest URLs).
- **Device remote stack:** BLE / classic-BT / WiFi transport for the GENUM robo-car fleet
  (`src/services/bleService.ts`, `sppService.ts`, `wifiService.ts`, `carProtocol.ts`).

> **Shared schema source of truth:** `genumsolutions-website/supabase/schema.sql` (sibling
> repo). The app's `mobile/supabase/` folder is intentionally empty (no local DB provisioning).
> The `mobile/supabase/functions/` folder contains **reference copies** of two Supabase Edge
> Functions that the app calls remotely (`contact` via `edgeUrls.contact`, `newsletter-subscribe`
> via `supabase.functions.invoke()`). These copies are for documentation only — they are NOT
> compiled by the app's TypeScript check (`tsconfig.json` excludes `supabase/functions/` because
> the Deno imports are not resolvable in the app's Expo/TS context). The real deployed functions
> live in `genumsolutions-website/supabase/functions/`. Keep these reference copies in sync with
> the website sources when the functions change.
>
> Keep fallback config files here (`roboCarCatalog.ts`, `project-catalog.ts`, `journal.ts`,
> `company.ts`) in sync with the website's `lib/` mirrors and the live DB.

---

## Admin Dashboard (Nov 2026)

The admin dashboard (`AdminScreen.tsx`) has a 10-tab layout:

| Tab                 | Description                                                  |
| ------------------- | ------------------------------------------------------------ |
| Dashboard           | Main overview                                                |
| Orders              | Order management                                             |
| Electronic Products | Product catalog                                              |
| 3D Products         | 3D printing catalog                                          |
| Projects            | Project packages                                             |
| Content             | Services, journal, home copy                                 |
| Users               | User directory + car profiles + robot profiles (3 sections)  |
| Logs                | System logs + user activity + fleet diagnostics (3 sections) |
| Settings            | Company info (17 fields) + training programs + pilot costs   |
| Profile             | User profile entries (edit-button pattern)                   |

### Users Tab — 3 Sections

The **Users** tab (`UsersSection`) has 3 sections:

1. **User Directory** — Searchable user list with name, email, phone, address, role, tier
2. **Car Profiles** — Per-car profiles with distinguished identity fields:
   - `profile_key` (stable: fw:boardId / BT MAC / wifi:uuid)
   - `car_name` (display name)
   - `unique_id` (unique identifier)
   - `settings` (JSON settings blob)
3. **Robot Profiles** — Per-robot settings with robot_code, telemetry_channel, parameters

**Edit-button pattern** (all sections):

- Read-only by default
- Tap "Edit" → form reveals
- Tap "Save" → persists and locks
- Tap "Cancel" → discards and returns to read-only

### Logs Tab — 3 Sections

1. **User Activity** — `user_activity_log` rows
2. **User Profiles** — `user_profile_entries` rows with edit per row
3. **Fleet Diagnostics** — Crash reports + app logs with scope filter

---

## Run locally

```bash
npm install         # install dependencies (first time)
npm start           # start Expo dev server (QR code for Expo Go)
npm run android     # open on Android emulator / device
```

---

## Environment

Copy/keep the gitignored `.env.local`:

```
EXPO_PUBLIC_SUPABASE_URL=        # project URL, e.g. https://<ref>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=   # public anon key (RLS-gated; fine to embed)
SUPABASE_URL=                    # same project URL (script/upload fallback)
SUPABASE_SERVICE_ROLE_KEY=       # server-only, used by scripts/upload-release.mjs
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=
```

Only the **anon key** reaches the app bundle. The service-role key stays out of it.

---

## Google sign-in setup (one-time, MANUAL)

This app is its **own** Android application (`com.genumsolutions.remote`), so it cannot
reuse the Android OAuth client created for `com.genumsolutions.app`.

Everything lives in the **existing** Google Cloud project **689924722337** (shared
with the original app and the website). Do not create a new project: the Android
client and the Web client used as the token audience must be in the same project.

1. Google Cloud -> APIs & Services -> Credentials -> **Create credentials -> OAuth
   client ID -> Android**: **Package name** `com.genumsolutions.remote`, **SHA-1**
   `2F:B0:86:E5:C8:EA:66:79:E1:7D:81:C7:BD:6A:5A:02:DA:3F:72:DF`. That SHA-1 is
   the release keystore's, verified against the shipped 5.2.3 APK itself. The Android
   client ID is never read by the app - the client only has to exist and match.
2. Reuse the **existing Web** client (`689924722337-g0k2gigtu2vq1e340f5ms92v6vk1m2kt...`) in that project. Do not create a
   second Web client: Supabase stores exactly one. It must list
   `https://jxgmbodzkmxanuwfaqxo.supabase.co/auth/v1/callback` as an authorized
   redirect URI, and its ID + secret go into Supabase -> Authentication -> Providers
   -> Google.
3. Add `genumsolutionsremote://auth` to Supabase -> Authentication -> URL Configuration ->
   **Redirect URLs** (matches `scheme` in `app.json`). The older docs said
   `genumsolutions://auth`, which is not a scheme this app registers.
4. `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` (GitHub Actions secret) must hold that Web
   client ID. `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID` is **unused** - it appears
   nowhere in `src/` or in `app.json`; do not set it.

Google Sign-In is native (`@react-native-google-signin/google-signin`), not routed
through any WebView.

---

## Device-test checklist (for the current 5.2.6 / 110 build)

1. **Fresh install, not an update.** If the old mislabeled APK was installed, uninstall
   `com.genumsolutions.app` copies first. `adb install` must report the new package
   `com.genumsolutions.remote`; the launcher must show the remote (gamepad) icon.
2. **Theme:** first launch is cockpit; Menu → Theme cycles cockpit → light → dark and
   the choice survives a restart.
3. **Tabs:** Home / Projects / User Preferences / Menu; projects list opens each deck;
   top-bar sign-in opens the account sheet.
4. **No lost control features:** connect over Bluetooth (SPP) and Wi-Fi, drive both
   sides, switch modes, open device setup/connection, run a deck command, send a
   factory reset from User Preferences.
5. **Admin:** the console shows only Dashboard / Users / Projects.
6. **Updates:** the in-app check reports “up to date” for 5.2.6/110 and refuses to
   downgrade. The website’s Remote card stays locked until the uploaded manifest
   declares `"package": "com.genumsolutions.remote"`.
7. **OTA:** close the app fully and reopen — a same-version bundle published on channel
   `production` is fetched on launch (`checkAutomatically` is `NEVER`, so the app asks).
   The version stays 5.2.6; only the JS changes.

---

## Release & update channels

Two channels can ship a change — pick one. **Do not bump the version for a JS-only fix.**

- **JS / assets only** — push `main`. `.github/workflows/ota-only.yml` publishes a
  same-version `eas update` bundle to channel `production` in a few minutes and devices on
  the same version pick it up on the next launch. No APK, no version bump.
  (The app calls `Updates.checkForUpdateAsync()` itself on launch — `checkAutomatically`
  is `NEVER` — so the bundle arrives through `checkForAnyUpdate`, not automatically.)
- **Native change** (`app.json`, plugins, dependencies, permissions, keystore, Gradle) —
  bump, push, and `.github/workflows/release.yml` builds, verifies the APK identity and
  publishes the manifest. `release.yml` only runs when a native file changed, and it
  refuses a push that touches none.

Where the version lives:

- `version` + `android.versionCode` in `app.json` (single source of truth)
- `package.json` `version` + lock (via `node scripts/bump-version.mjs <ver> <code>`)
- `src/config/site.ts` derives `APP_VERSION` from `app.json` at runtime — never edit it by
  hand (a stale copy there once made the app offer an update the device already had).
- `android/` is **not checked in** — Expo prebuild generates it in CI — so there is no
  `build.gradle` in the repo to keep in sync.

Shop and remote always share a version and versionCode so they stay merge-friendly.

The website's `/app` reads the live `release-*.json` manifest, so it follows a publish on
its own; the bundled fallbacks in `genumsolutions-website/lib/company.ts` only matter when
that fetch fails.

Build notes:

- LongPaths is disabled on `E:\`, so release Gradle builds run from a mirror at `C:\bs`
  (keep `C:\bs` in sync with `mobile/`, including `keystores/` and `.env.local`).
- Upload the signed APK with `node scripts/upload-release.mjs` (secrets in `.env.local`).
- OTA hot-patches: `ota-only.yml` is JS-only and does not bump the app version.
  `app.json` currently derives `runtimeVersion` from `appVersion`, so an OTA only
  applies to a native build with the same app version; publish a matching native build
  before changing the app version.
