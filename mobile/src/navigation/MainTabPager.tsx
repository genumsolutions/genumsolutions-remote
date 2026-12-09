// =====================================================================
// MainTabPager - the main tab area as a horizontal swipeable pager.
//
// Home / Shop / Cart / Menu live as pages of a react-native-pager-view so
// the user can swipe between them; Account lives in the top bar (website
// parity). The Menu page is a normal tab - it renders in the same space
// between the brand header and the bottom tab bar like the other three. The
// pager is
// kept in sync with the active tab that lives on the `Main` route's `screen`
// param:
//   - a swipe  -> onPageSelected -> navigation.setParams({ screen })
//   - a tab tap / navigate('Main', { screen }) -> params change ->
//     useEffect -> pagerRef.setPage(index)
//
// This keeps every external tab-switch call site (`navigate('Main', { screen:
// 'X' })`) working unchanged while the content itself swipes horizontally.
// Per-screen state is preserved because pager-view keeps all pages mounted.
// The custom bottom tab bar is rendered here (not by a tab navigator), so the
// tab strip and page content can never fight for vertical space.
//
// Android back is handled here too: a single back press from any non-Home tab
// goes Home (exactly one step), and once on Home the OS default runs (exit the
// app / pop a screen beneath Main). This is the standard bottom-nav behavior
// for a multi-stage app - it never jumps more than one step per press.
// =====================================================================
import React, { useCallback, useEffect, useRef, useState } from "react";
import { BackHandler, Pressable, Text, View } from "react-native";
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import type { RouteProp } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Platform } from "react-native";
import { Feather } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { useApp } from "../context/AppContext";
import { BrandHeader } from "../components/BrandHeader";
import type { MainTabParamList, RootStackParamList } from "./types";
import { useAccentColor } from "../theme/accent";

// Web-preview safety: react-native-pager-view ships a native-codegen
// module whose web bundle path currently throws
// `TypeError: (0 , _reactNativeWebDistIndex.codegenNativeCommands) is not a
// function` in this workspace export. Until that is resolved upstream/at build
// time, keep the pager import off web so web preview/x-base can mount and
// render. Native builds still use the real pager via the dynamic import below.
let PagerView: React.ComponentType<any> | null = null;
let PagerViewOnPageSelectedEvent: any = null;

if (Platform.OS !== "web") {
  const RNVWPager = require("react-native-pager-view");
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  PagerView = RNVWPager.default;
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  PagerViewOnPageSelectedEvent = RNVWPager.PagerViewOnPageSelectedEvent;
}

type TabKey = keyof MainTabParamList;

// U-44 (2026-09-26, owner): 4-tab bottom nav — Cart is NOT a tab anymore
// (the BrandHeader bag icon, top right, is the cart entry point). Cart lives in
// the stack below Main.
// CORRECTION: this comment used to say the Cart screen "stays mounted in the
// pager" so that `navigate('Main', { screen: 'Cart' })` call sites kept working.
// There are ZERO such call sites left in src, and Cart is not in TAB_ORDER
// below, so nothing was keeping it mounted. The text described behaviour that
// no longer existed.
//
// Remote app bottom nav (owner 2026-12-07): Home / Projects / User
// Preferences / Menu. "Projects" is the control-deck hub; storefront tabs live
// in genumsolutions-shop.
const TAB_ORDER: TabKey[] = ["Home", "Projects", "UserPreferences", "Menu"];

type IconName = ComponentProps<typeof Feather>["name"];
// Bottom-strip labels (U-44): the tabs are named like the customer website.
const TAB_LABELS: Record<TabKey, string> = {
  Home: "Home",
  Projects: "Projects",
  UserPreferences: "Preferences",
  Menu: "Menu",
};
const TAB_ICONS: Record<TabKey, IconName> = {
  Home: "home",
  Projects: "layers",
  UserPreferences: "sliders",
  Menu: "menu",
};
type Nav = NativeStackNavigationProp<RootStackParamList, "Main">;
type MainRoute = RouteProp<RootStackParamList, "Main">;

type MainTabPagerProps = {
  screens: { [K in TabKey]: React.ComponentType };
};

export function MainTabPager({ screens }: MainTabPagerProps) {
  const navigation = useNavigation<Nav>();
  const route = useRoute<MainRoute>();
  const insets = useSafeAreaInsets();
  // Hooks must run once per render, at the top of the component - never inside
  // the TAB_ORDER.map() below (that violated the rules of hooks in 5.2.8 and
  // crashed the release build on device).
  const accent = useAccentColor();
  useApp(); // keeps the provider subscribed to auth/role changes (no cart in this app)
  const pagerRef = useRef<any>(null);
  const currentPageRef = useRef<number>(0);
  const [page, setPage] = useState<TabKey>(() =>
    initialTab(route.params?.screen),
  );

  const initialIndex = useRef<number>(
    TAB_ORDER.indexOf(initialTab(route.params?.screen)),
  );

  // Derive the page from the `screen` param so external tab switches land.
  const syncToParam = useCallback(() => {
    const target = TAB_ORDER.indexOf(initialTab(route.params?.screen));
    if (target < 0 || target === currentPageRef.current) return;
    currentPageRef.current = target;
    setPage(TAB_ORDER[target]);
    if (PagerView) {
      pagerRef.current?.setPage(target);
    }
  }, [route.params?.screen]);

  useEffect(() => {
    syncToParam();
  }, [syncToParam]);

  const onPageSelected = useCallback(
    (event: any) => {
      const index = event.nativeEvent.position;
      currentPageRef.current = index;
      const key = TAB_ORDER[index];
      setPage(key);
      if (route.params?.screen !== key) {
        (navigation.setParams as (p: { screen?: TabKey }) => void)({
          screen: key,
        });
      }
    },
    [navigation, route.params?.screen],
  );

  const goToTab = useCallback(
    (key: TabKey) => {
      const index = TAB_ORDER.indexOf(key);
      if (index < 0 || index === currentPageRef.current) return;
      currentPageRef.current = index;
      setPage(key);
      if (PagerView) {
        pagerRef.current?.setPage(index);
      }
      if (route.params?.screen !== key) {
        (navigation.setParams as (p: { screen?: TabKey }) => void)({
          screen: key,
        });
      }
    },
    [navigation, route.params?.screen],
  );

  // Re-sync whenever Main regains focus (e.g. after a pushed screen like Admin
  // pops back). The param may not have changed, so the effect above won't run;
  // this guarantees the pager lands on the tab the user left, not a drifted /
  // initial one.
  useFocusEffect(
    useCallback(() => {
      const index = TAB_ORDER.indexOf(initialTab(route.params?.screen));
      if (index >= 0 && index !== currentPageRef.current) {
        currentPageRef.current = index;
        setPage(TAB_ORDER[index]);
        if (PagerView) {
          pagerRef.current?.setPage(index);
        }
      }

      // Android back while inside the tabs: a SINGLE back press from any
      // non-Home tab goes Home (one step), and once on Home the OS handles
      // it (exit app / pop stack). This is the standard bottom-nav behavior for a
      // multi-stage app - never more than one step per press.
      const sub = BackHandler.addEventListener("hardwareBackPress", () => {
        if (Platform.OS !== "web") {
          const current = TAB_ORDER[currentPageRef.current];
          if (current !== "Home") {
            goToTab("Home");
            return true;
          }
          return false;
        }
        return false;
      });
      return () => sub.remove();
    }, [route.params?.screen, goToTab]),
  );

  return (
    <View className="flex-1 bg-surface">
      <BrandHeader />
      {PagerView ? (
        <PagerView
          ref={pagerRef}
          style={{ flex: 1 }}
          initialPage={initialIndex.current}
          onPageSelected={onPageSelected}
          offscreenPageLimit={1}
        >
          {TAB_ORDER.map((key) => {
            const Screen = screens[key];
            return (
              <View key={key} className="flex-1 bg-surface">
                <Screen />
              </View>
            );
          })}
        </PagerView>
      ) : (
        // Web fallback: render all tabs stacked (vertical tab list) so every
        // route is reachable in web preview without the native pager crash.
        <View className="flex-1 overflow-y-auto">
          {TAB_ORDER.map((key) => {
            const active = key === page;
            const Screen = screens[key];
            return (
              <View key={key} className="flex-1 border-b border-line">
                <Screen />
              </View>
            );
          })}
        </View>
      )}

      <View
        style={{ paddingBottom: insets.bottom }}
        className="flex-row items-center border-t border-line bg-card px-2 pt-1.5"
      >
        {TAB_ORDER.map((key) => {
          const active = key === page;
          const color = active ? accent : "#64748b";
          return (
            <Pressable
              key={key}
              onPress={() => goToTab(key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={key}
              className="flex-1 items-center justify-center py-1"
            >
              <View
                className={`items-center rounded-2xl px-4 pb-1.5 pt-2 ${active ? "bg-navy/20" : ""}`}
              >
                <Feather name={TAB_ICONS[key]} size={21} color={color} />
                <Text
                  className={`mt-1 text-[10px] font-bold ${active ? "text-navy" : "text-muted"}`}
                >
                  {TAB_LABELS[key]}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function initialTab(screen: TabKey | undefined): TabKey {
  return screen && TAB_ORDER.includes(screen) ? screen : "Home";
}
