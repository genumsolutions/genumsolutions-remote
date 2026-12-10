// =====================================================================
// App - the GENUM Solutions REMOTE (control) app.
//
// Split from genumsolutions-app (2026-12-06). Fully NATIVE with its own UI/UX.
// It reads and writes the SAME Supabase database as the website and the shop
// app (profiles, devices, robot profiles, control telemetry) - it does NOT load
// pages from the website and never talks to the shop app directly. There is no
// WebView.
//
// Unlike the storefront app, this one has no cart and no checkout return links.
//
//   NavigationContainer -> RootNavigator (tabs + stack)
//   AppProvider          native auth + cart state
//   SignInSheet          global sign-in / sign-up / reset overlay
// =====================================================================
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import { Platform, UIManager, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import * as Linking from "expo-linking";
import "./global.css";

import { RootNavigator } from "./src/navigation/RootNavigator";
import { SignInSheet } from "./src/components/SignInSheet";
import { AppProvider, useApp } from "./src/context/AppContext";
import { CollectionProvider } from "./src/context/CollectionContext";
import { navigationRef } from "./src/navigation/navigationRef";
import { recordScreenView } from "./src/services/analyticsService";

// ⑤ (owner snag, 2026-10-02 audit): the Control Panel's connect flow
// collapses the address/scan card the moment a link goes live, and the
// content below it jumps by that card's height. TransportPicker now asks
// for an ease-in-ease-out layout pass on those transitions; on Android's
// legacy architecture that pass only exists behind this experimental flag
// (a no-op on Fabric, where the flag does not exist). Guarded by the API
// check so it never crashes a build where it was removed.
if (
  Platform.OS === "android" &&
  typeof UIManager.setLayoutAnimationEnabledExperimental === "function"
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

/** Walk the navigation state tree to the focused route and return its name. */
function getActiveRouteName(state: unknown): string | null {
  const s = state as {
    routes?: { state?: unknown; name?: string }[];
    index?: number;
  } | null;
  if (!s || !s.routes || s.index == null) return null;
  const route = s.routes[s.index];
  if (!route) return null;
  if (route.state) return getActiveRouteName(route.state);
  return route.name ?? null;
}

// Deep links map each screen to a URL so the browser/OS back action and
// external links move exactly one step through the stack. There are no
// payment-return links here: checkout belongs to genumsolutions-shop.
const linking = {
  prefixes: [Linking.createURL("/"), "genumsolutionsremote://"],
  config: {
    screens: {
      Main: {
        screens: {
          Home: "",
          Projects: "projects",
          // Legacy link kept working after the Control tab was renamed.
          Control: "control",
          UserPreferences: "preferences",
          Menu: "menu",
        },
      },
      Account: "account",
      Tools: "tools",
      // The per-car remote screen is registered as `RemoteControl`, not
      // `CarRemote`; its only param is `category` — see RootStackParamList.
      RemoteControl: "car",
      Admin: "admin",
      ProjectDetail: "project/:id",
      Legal: "legal/:doc",
      Update: "update",
    },
  },
};

function Shell() {
  const { authSheetOpen, setAuthSheetOpen } = useApp();

  // Record page views into the shared page_views table (best-effort).
  // Records once when navigation is ready, then on every route change;
  // the service debounces repeated views of the same screen.
  useEffect(() => {
    const track = () => {
      const name = getActiveRouteName(navigationRef.getRootState());
      if (name) void recordScreenView(`/${name}`);
    };
    const unsubReady = navigationRef.addListener("ready", track);
    const unsubState = navigationRef.addListener("state", track);
    return () => {
      unsubReady();
      unsubState();
    };
  }, []);

  return (
    <View className="flex-1 bg-surface">
      <StatusBar style="light" />
      <NavigationContainer ref={navigationRef} linking={linking}>
        <RootNavigator />
      </NavigationContainer>
      <SignInSheet
        visible={authSheetOpen}
        onRequestClose={() => setAuthSheetOpen(false)}
      />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        {/* U-47: app-wide heart sync — mounts INSIDE AppProvider so it can
            react to sign-in/sign-out; cards across every screen read it. */}
        <CollectionProvider>
          <Shell />
        </CollectionProvider>
      </AppProvider>
    </SafeAreaProvider>
  );
}
