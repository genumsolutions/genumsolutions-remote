// =====================================================================
// adminScope.ts — which admin surface THIS app exposes.
//
// Split (2026-12-06): the admin console itself (screens/AdminScreen.tsx +
// services/adminService.ts) is shared, whole-file, between
// genumsolutions-app, genumsolutions-shop and genumsolutions-remote. What
// differs per app is the SCOPE: the shop app manages the storefront, the
// remote app manages the control/fleet side. Both read and write the same
// Supabase tables through the same service, so there is no forked logic to
// merge back — only this file.
//
// Keep the values inside the canonical sets in config/adminTabs.ts (tabs) and
// the Users-tab section list in screens/AdminScreen.tsx (sections).
// =====================================================================
import type { AdminTab } from "./adminTabs";

/**
 * Tabs this app's admin console renders, in canonical order.
 * The remote app owns the fleet/control console: accounts and the control
 * surfaces (robot profiles, app/system logs, activity) under Users, plus the
 * dashboard. It exposes the shared Electronic Products and Learning surfaces so remote
 * staff can manage those (the Learning tab moved training, pilot and curriculum
 * out of Content). Content (site services, journal, home copy) belongs to
 * genumsolutions-shop (storefront). Catalogue, orders, 3D products
 * and storefront settings also belong to genumsolutions-shop.
 */
export const ADMIN_SCOPE_TABS = [
  "Dashboard",
  "Users",
  "Projects",
  "Electronic Products",
  "Learning",
] as const satisfies readonly AdminTab[];

export type AdminScopeTab = (typeof ADMIN_SCOPE_TABS)[number];

/**
 * Sections of the Users tab this app renders. The remote app manages accounts,
 * per-robot profiles and the control diagnostics (crash reports, app logs,
 * user activity). Customer project profiles and messages belong to
 * genumsolutions-shop.
 */
export const ADMIN_SCOPE_USER_SECTIONS = [
  "Users",
  "Messages",
  "Robot Profiles",
  "Activity",
  "Profile Entries",
  "Crash Reports",
  "Danger Zone",
] as const;

export type AdminScopeUserSection = (typeof ADMIN_SCOPE_USER_SECTIONS)[number];
