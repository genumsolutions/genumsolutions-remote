// =====================================================================
// RemoteHomeScreen - landing page for the REMOTE (control) app.
//
// Redesigned 2026-12-06 as a purpose-built remote launcher: a device-status
// hero, one-tap connection actions, the machine decks and the link guarantees
// a bench user cares about. The storefront home stays in genumsolutions-shop.
//
// Deliberately a launcher, not a second dashboard: connection state, drive
// controls and telemetry live in ToolsScreen / RemoteControlScreen, so this
// page stays fast and never competes with a live link.
// =====================================================================
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { useAccentColor } from "../theme/accent";
import { useApp } from "../context/AppContext";
import { company } from "../config/company";
import type { RootStackParamList } from "../navigation/types";

type Nav = NativeStackNavigationProp<RootStackParamList>;
type IconName = ComponentProps<typeof Feather>["name"];

// The real control categories (same slugs the Control Panel / project catalog
// uses). Home is a launcher only; the full deck lives in the Projects tab.
const PROJECTS: { slug: string; name: string; body: string; icon: IconName }[] = [
  {
    slug: "robocar",
    name: "Robo Car",
    body: "Drive decks, steering trim and live telemetry.",
    icon: "cpu",
  },
  {
    slug: "home-automation",
    name: "Smart Home",
    body: "Relays, sensors and room scenes.",
    icon: "home",
  },
  {
    slug: "drones",
    name: "Drones",
    body: "Flight deck, gimbal and altitude.",
    icon: "send",
  },
];

const GUARANTEES: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "wifi",
    title: "Bluetooth link",
    body: "Pair straight from the phone — no router needed.",
  },
  {
    icon: "wifi",
    title: "Wi-Fi or hotspot",
    body: "Join a router or the car's own access point.",
  },
  {
    icon: "shield",
    title: "Device safety",
    body: "Auto-disconnect and secure mode when link drops.",
  },
  {
    icon: "clock",
    title: "Connection history",
    body: "Last link times and reconnect status.",
  },
];

export function RemoteHomeScreen() {
  const navigation = useNavigation<Nav>();
  const accent = useAccentColor();
  const { isSignedIn, user, isPro, isStaff, setAuthSheetOpen } = useApp();

  const quickActions: {
    icon: IconName;
    title: string;
    body: string;
    onPress: () => void;
  }[] = [
    {
      icon: "target",
      title: "Control panel",
      body: "Pick a machine and open its deck.",
      onPress: () => navigation.navigate("Main", { screen: "Projects" }),
    },
    {
      icon: "link",
      title: "Connect a device",
      body: "Bluetooth, Wi-Fi or the car hotspot.",
      onPress: () => navigation.navigate("DeviceSetup"),
    },
    {
      icon: "sliders",
      title: "Robot profiles",
      body: "Names, codes and saved preferences.",
      onPress: () =>
        navigation.navigate("Main", { screen: "UserPreferences" }),
    },
  ];

  return (
    <ScrollView
      className="flex-1 bg-surface"
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      {/* ---- Hero: identity, readiness, primary action ---- */}
      <View className="px-4 pt-4">
        <View className="overflow-hidden rounded-[30px] bg-navy px-5 pb-6 pt-5">
          {/* Concentric "signal" rings, purely decorative. */}
          <View
            pointerEvents="none"
            className="absolute -right-14 -top-16 h-52 w-52 rounded-full border border-white/10"
          />
          <View
            pointerEvents="none"
            className="absolute -right-6 -top-8 h-36 w-36 rounded-full border border-white/10"
          />
          <View
            pointerEvents="none"
            className="absolute right-4 top-4 h-14 w-14 items-center justify-center rounded-2xl bg-white/10"
          >
            <Feather name="radio" size={24} color="#a5f3fc" />
          </View>

          <View className="flex-row items-center gap-2">
            <View className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
            <Text className="text-[10px] font-black uppercase tracking-[.22em] text-white/70">
              {company.shortName} Remote
            </Text>
          </View>
          <Text className="mt-3 max-w-[260px] font-display text-[30px] font-bold leading-[1.08] tracking-tight text-white">
            One remote.{"\n"}Every machine.
          </Text>
          <Text className="mt-3 max-w-[290px] text-sm leading-5 text-white/75">
            Connect over Bluetooth or Wi-Fi, open a deck and keep the live
            telemetry in view while you drive.
          </Text>

          <View className="mt-4 flex-row flex-wrap gap-2">
            <HeroPill label={isSignedIn ? "Synced" : "Local only"} tone="cyan" />
            <HeroPill label={isPro ? "Full access" : "Free"} tone="plain" />
            {isStaff ? <HeroPill label="Staff" tone="gold" /> : null}
          </View>
          {/* AUDIT-2026-12-09 (R-08): the two pills above were never
              explained. One line under them says what each state buys. */}
          <Text className="mt-2 max-w-[290px] text-[11px] leading-4 text-white/60">
            {isSignedIn
              ? "Synced — robots and preferences follow your account."
              : "Local only — stored on this device until you sign in."}{" "}
            {isPro ? "Full access covers every control." : "Free plan."}
          </Text>

          <Pressable
            onPress={() => navigation.navigate("Tools")}
            accessibilityRole="button"
            accessibilityLabel="Open the control panel"
            className="mt-5 flex-row items-center justify-center gap-2 rounded-full bg-white py-3.5"
          >
            <Feather name="target" size={16} color="#0e7490" />
            <Text className="text-sm font-black text-navy">Open control panel</Text>
            <Feather name="arrow-right" size={16} color="#0e7490" />
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate("DeviceSetup")}
            accessibilityRole="button"
            accessibilityLabel="Connect a device"
            className="mt-2 flex-row items-center justify-center gap-2 rounded-full border border-white/25 py-3"
          >
            <Feather name="plus-circle" size={15} color="#ffffff" />
            <Text className="text-sm font-bold text-white">Connect a device</Text>
          </Pressable>
        </View>
      </View>

      {/* ---- Quick actions ---- */}
      <Text className="mb-2 mt-6 px-5 text-[11px] font-black uppercase tracking-[.18em] text-muted">
        Start here
      </Text>
      <View className="px-4">
        {quickActions.map((action) => (
          <Pressable
            key={action.title}
            onPress={action.onPress}
            accessibilityRole="button"
            accessibilityLabel={action.title}
            className="mb-2 flex-row items-center gap-3 rounded-2xl border border-line bg-card p-4 active:bg-mist"
          >
            <View className="h-11 w-11 items-center justify-center rounded-xl bg-mist">
              <Feather name={action.icon} size={18} color={accent} />
            </View>
            <View className="min-w-0 flex-1">
              <Text className="font-bold text-ink">{action.title}</Text>
              <Text className="mt-0.5 text-xs leading-4 text-muted">
                {action.body}
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color="#94a3b8" />
          </Pressable>
        ))}
      </View>

      {/* ---- Command decks ---- */}
      <View className="mb-2 mt-6 flex-row items-end justify-between px-5">
        <Text className="text-[11px] font-black uppercase tracking-[.18em] text-muted">
          Command decks
        </Text>
        <Text className="text-[10px] font-bold text-muted">Tap to open</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
      >
        {PROJECTS.map((deck) => (
          <Pressable
            key={deck.slug}
            onPress={() => navigation.navigate("Tools", { category: deck.slug })}
            accessibilityRole="button"
            accessibilityLabel={`Open the ${deck.name} deck`}
            className="w-44 rounded-2xl border border-line bg-card p-4 active:bg-mist"
          >
            <View className="h-10 w-10 items-center justify-center rounded-xl bg-navy/10">
              <Feather name={deck.icon} size={18} color={accent} />
            </View>
            <Text className="mt-3 font-display text-base font-bold text-ink">
              {deck.name}
            </Text>
            <Text className="mt-1 text-[11px] leading-4 text-muted">
              {deck.body}
            </Text>
            <View className="mt-3 flex-row items-center gap-1">
              <Text className="text-[11px] font-black uppercase tracking-wide text-navy">
                Open deck
              </Text>
              <Feather name="arrow-right" size={12} color={accent} />
            </View>
          </Pressable>
        ))}
      </ScrollView>

      {/* ---- Link guarantees ---- */}
      <Text className="mb-2 mt-7 px-5 text-[11px] font-black uppercase tracking-[.18em] text-muted">
        Built for the bench
      </Text>
      <View className="flex-row flex-wrap px-3">
        {GUARANTEES.map((item) => (
          <View key={item.title} className="w-1/2 p-1">
            <View className="h-full rounded-2xl border border-line bg-card p-3.5">
              <Feather name={item.icon} size={16} color={accent} />
              <Text className="mt-2 text-xs font-bold text-ink">{item.title}</Text>
              <Text className="mt-1 text-[11px] leading-4 text-muted">
                {item.body}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* ---- Account strip ---- */}
      <View className="mx-4 mt-6 rounded-2xl border border-line bg-card p-4">
        <View className="flex-row items-center gap-3">
          <View className="h-10 w-10 items-center justify-center rounded-full bg-navy">
            <Text className="text-xs font-black text-white">
              {(user?.name || "U")
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part[0]?.toUpperCase())
                .join("")}
            </Text>
          </View>
          <View className="min-w-0 flex-1">
            <Text numberOfLines={1} className="font-bold text-ink">
              {isSignedIn ? user?.name || "GENUM account" : "Sign in to sync"}
            </Text>
            <Text numberOfLines={1} className="mt-0.5 text-xs text-muted">
              {isSignedIn
                ? user?.email || "Devices and profiles follow this account."
                : "Keep your garage and robot profiles across phones."}
            </Text>
          </View>
        </View>
        <View className="mt-3 flex-row gap-2">
          {isSignedIn ? (
            <Pressable
              onPress={() => navigation.navigate("Account")}
              accessibilityRole="button"
              accessibilityLabel="Open account"
              className="flex-1 items-center rounded-full border border-line py-2.5"
            >
              <Text className="text-xs font-bold text-navy">My account</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={() => setAuthSheetOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Sign in"
              className="flex-1 items-center rounded-full bg-navy py-2.5"
            >
              <Text className="text-xs font-black text-white">Sign in</Text>
            </Pressable>
          )}
          {isStaff ? (
            <Pressable
              onPress={() => navigation.navigate("Admin")}
              accessibilityRole="button"
              accessibilityLabel="Open admin dashboard"
              className="flex-1 items-center rounded-full border border-line py-2.5"
            >
              <Text className="text-xs font-bold text-navy">Admin</Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={() => navigation.navigate("Update")}
              accessibilityRole="button"
              accessibilityLabel="Check for app updates"
              className="flex-1 items-center rounded-full border border-line py-2.5"
            >
              <Text className="text-xs font-bold text-navy">App updates</Text>
            </Pressable>
          )}
        </View>
      </View>

      <Text className="mt-5 px-5 text-center text-[11px] leading-4 text-muted">
        Keep the car on a stable supply while driving. Link switching and
        fail-safe behavior are explained in the Control panel.
      </Text>
    </ScrollView>
  );
}

function HeroPill({
  label,
  tone,
}: {
  label: string;
  tone: "cyan" | "gold" | "plain";
}) {
  const toneClass =
    tone === "cyan"
      ? "bg-cyan-400/20 text-cyan-100"
      : tone === "gold"
        ? "bg-gold/25 text-amber-100"
        : "bg-white/15 text-white";
  return (
    <View className={`rounded-full px-3 py-1 ${toneClass}`}>
      <Text className="text-[10px] font-black uppercase tracking-wide">
        {label}
      </Text>
    </View>
  );
}
