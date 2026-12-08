// =====================================================================
// Update config - where THIS app checks for a newer release and downloads it.
//
// Split (2026-12-06): both split apps publish into the SAME public
// `app-releases` bucket as genumsolutions-app, so each app owns a distinct
// APK name + manifest. Never reuse another app's filenames here.
//
// The app is distributed as a signed APK (no app store), so updates are
// "check the manifest, download the APK, hand it to the Android installer".
// Keep the values here in sync with what is published to Supabase storage.
//
// TWO CHANNELS — a manifest entry can arrive from either one:
//   • APK  (release.yml): a version bump. New version/versionCode, new file.
//   • OTA  (ota-only.yml): a same-version JS bundle via expo-updates. No APK;
//     the manifest keeps its version and only `notes` (prefixed "OTA ·") and
//     `updated_at` move. A device on the same runtimeVersion reloads and gets
//     the fix without reinstalling.
// So this file is never edited for an OTA publish — only for a native change.
//
// OTA transport (native, baked at build time): app.json `updates.url` points at
// this app's EAS project and `updates.requestHeaders["expo-channel-name"]` is
// "production", which ota-only.yml publishes to. Changing either needs a new APK.
// =====================================================================

export const APK_URL =
  "https://jxgmbodzkmxanuwfaqxo.supabase.co/storage/v1/object/public/app-releases/genum-solutions-remote-latest.apk";

// A small JSON manifest next to the APK describing the newest published
// release. Updated by scripts/upload-release.mjs on every publish.
export const RELEASE_MANIFEST_URL =
  "https://jxgmbodzkmxanuwfaqxo.supabase.co/storage/v1/object/public/app-releases/release-remote.json";

// Expected shape of release.json (written by scripts/upload-release.mjs):
//   { "version": "1.5.5", "version_code": 13, "apkUrl": "https://...",
//     "latestApkUrl": "https://...", "size_mb": 34.5, "sizeLabel": "34.5 MB",
//     "notes": "...", "updated_at": "..." }
export type ReleaseManifest = {
  version: string;
  version_code?: number;
  apkUrl?: string;
  latestApkUrl?: string;
  size_mb?: number;
  /** Human-readable size, e.g. "34.5 MB" (set by upload-release.mjs). */
  sizeLabel?: string;
  /** Legacy alias some older manifests use for the size label. */
  size?: string;
  notes?: string;
  updated_at?: string;
};
