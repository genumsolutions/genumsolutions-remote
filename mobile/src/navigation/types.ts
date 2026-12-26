// =====================================================================
// Navigation param types for the GENUM Solutions REMOTE app.
//
// Split from genumsolutions-app (2026-12-06). Whole-file split: this file is
// the remote app's copy of mobile/src/navigation/types.ts with the storefront
// routes (Shop / Cart / ProductDetail / Checkout / OrderSuccess / Printing /
// Services / Projects / Journal) removed. Control routes are unchanged, so
// both repos stay mergeable.
//
// The bottom bar is Home / Projects / User Preferences / Menu (owner
// 2026-12-07). Projects is the control-deck hub; Account and Admin are stack
// screens reached from the top bar and Menu.
// =====================================================================
import type { NavigatorScreenParams } from "@react-navigation/native";

export type MainTabParamList = {
  Home: undefined;
  Projects: undefined; // control deck hub (ToolsScreen)
  Learning: undefined; // learning tab (training programs + curriculum)
  Menu: undefined;
};

export type RootStackParamList = {
  Main: NavigatorScreenParams<MainTabParamList> | undefined;
  Account: undefined;
  Admin: undefined;
  AdminUserDetail: { userId: string };
  Update: undefined;
  Tools: { category?: string } | undefined;
  /** Immersive game-style joystick remote window (opened from the Control
   *  Panel's header joystick icon). Same hub state as Tools; own full-screen,
   *  landscape-by-default UI. PRO USERS ONLY — the screen enforces the tier. */
  RemoteControl: { category?: string } | undefined;
  /** R4-7: the user hub — devices ever connected + per-robot profiles. */
  UserPreferences: undefined;
  /** Layered per-robot profile page opened from UserPreferences. */
  UserRobotProfile: { robotId: string };
  /** Layered per-car detail page opened from UserPreferences. */
  UserDeviceDetail: { profileKey: string };
  Journal: undefined;
  About: undefined;
  /** Project package page — the same product-style detail the Shop and Pro
   *  apps open, reached from the Projects grid. */
  ProjectDetail: { id: string };
  /** U-49 (2026-09-28): the connection wizard — every link method gets a row
   *  here (BT SPP, own-AP and STA are built; BLE / ESP remote are placeholders),
   *  then hands off to DeviceConnection for the chosen kind. */
  DeviceSetup: undefined;
  DeviceConnection: { kind: string; deviceName: string };
  Legal: { doc: "privacy" | "terms" };
};
