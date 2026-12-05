// =====================================================================
// Navigation param types for the GENUM Solutions REMOTE app.
//
// Split from genumsolutions-app (2026-12-06). Whole-file split: this file is
// the remote app's copy of mobile/src/navigation/types.ts with the storefront
// routes (Shop / Cart / ProductDetail / Checkout / OrderSuccess / Printing /
// Services / Projects / Journal) removed. Control routes are unchanged, so
// both repos stay mergeable.
//
// The bottom bar is Home / Control / Menu. Account and Admin are stack
// screens.
// =====================================================================
import type { NavigatorScreenParams } from "@react-navigation/native";

export type MainTabParamList = {
  Home: undefined;
  Control: undefined; // control panel hub (ToolsScreen)
  Menu: undefined;
};

export type RootStackParamList = {
  Main: NavigatorScreenParams<MainTabParamList> | undefined;
  Account: undefined;
  Admin: undefined;
  Update: undefined;
  Contact: undefined;
  About: undefined;
  Tools: { category?: string } | undefined;
  /** Immersive game-style joystick remote window (opened from the Control
   *  Panel's header joystick icon). Same hub state as Tools; own full-screen,
   *  landscape-by-default UI. PRO USERS ONLY — the screen enforces the tier. */
  RemoteControl: { category?: string } | undefined;
  /** R4-7: the user hub — devices ever connected + per-robot profiles. */
  UserPreferences: undefined;
  /** U-49 (2026-09-28): the connection wizard — every link method gets a row
   *  here (BT SPP, own-AP and STA are built; BLE / ESP remote are placeholders),
   *  then hands off to DeviceConnection for the chosen kind. */
  DeviceSetup: undefined;
  DeviceConnection: { kind: string; deviceName: string };
  OpenTools: undefined;
  Legal: { doc: "privacy" | "terms" };
};
