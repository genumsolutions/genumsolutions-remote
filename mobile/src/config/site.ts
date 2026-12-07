// =====================================================================
// Site config - app version & branding. There is no website URL here:
// the app is fully native and talks to the shared Supabase database only.
// =====================================================================

// Display version for the app (menu -> "App v…").
//
// The value is read from app.json's expo.version instead of being duplicated
// here. Duplicating it is what let this file say 5.1.0 while shipping 5.2.1:
// the in-app update check compared that constant with the release manifest and
// kept offering a version that was already installed. Read the single source of
// truth so the check can never agree with an old number again.
export const APP_VERSION = readAppVersion();

function readAppVersion(): string {
  try {
    // app.json is generated at build time from expo.extra / the app manifest.
    const appJson = require("../../app.json") as { expo?: { version?: string } };
    const version = appJson?.expo?.version?.trim();
    if (version) return version;
  } catch {
    // Fall through to the published manifest check below.
  }
  return "";
}
