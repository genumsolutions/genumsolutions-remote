// =====================================================================
// RemoteHomeScreen - landing page for the REMOTE (control) app.
//
// New in genumsolutions-remote (2026-12-06). The shop app's HomeScreen is the
// storefront home (products, services, promotions) and stays in
// genumsolutions-shop; this app opens on what a control user actually needs:
// the live control panel, the device garage and their per-robot profiles.
//
// Deliberately thin - it is a launcher, not a second dashboard. All control
// logic lives in ToolsScreen and the tools/ subsystem.
// =====================================================================
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { useApp } from "../context/AppContext";
import { company } from "../config/company";
import type { RootStackParamList } from "../navigation/types";

type Nav = NativeStackNavigationProp<RootStackParamList>;
type IconName = ComponentProps<typeof Feather>["name"];

const ACTIONS: { icon: IconName; title: string; body: string; screen: keyof RootStackParamList }[] = [
  {
    icon: "cpu",
    title: "Control panel",
    body: "Connect a robot, pick a deck and drive it.",
    screen: "Tools",
  },
  {
    icon: "bluetooth",
    title: "Connect a device",
    body: "Bluetooth, Wi-Fi or the car's own hotspot.",
    screen: "DeviceSetup",
  },
  {
    icon: "sliders",
    title: "Robot profiles",
    body: "Per-robot preferences, codes and telemetry picks.",
    screen: "UserPreferences",
  },
];

export function RemoteHomeScreen() {
  const navigation = useNavigation<Nav>();
  const { isSignedIn, user, isPro, isStaff } = useApp();

  return (
    <ScrollView
      className="flex-1 bg-surface"
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
    >
      <View className="rounded-3xl bg-navy p-6">
        <Text className="text-[11px] font-black uppercase tracking-[0.18em] text-white/70">
          {company.name}
        </Text>
        <Text className="mt-2 font-display text-2xl font-bold text-white">
          Control centre
        </Text>
        <Text className="mt-2 text-sm leading-5 text-white/80">
          {isSignedIn
            ? `Signed in as ${user?.name || user?.email || "your account"}.`
            : "Sign in to sync your devices and per-robot profiles."}
        </Text>
        <View className="mt-4 flex-row flex-wrap gap-2">
          <Pill label={isPro ? "Pro" : "Free"} />
          {isStaff ? <Pill label="Staff" /> : null}
          <Pill label={isSignedIn ? "Synced" : "Local only"} />
        </View>
      </View>

      <Text className="mb-2 mt-6 px-1 text-[11px] font-black uppercase tracking-[0.12em] text-muted">
        Start here
      </Text>
      {ACTIONS.map((a) => (
        <Pressable
          key={a.title}
          onPress={() => navigation.navigate(a.screen as never)}
          accessibilityRole="button"
          accessibilityLabel={a.title}
          className="mb-2 flex-row items-center gap-3 rounded-2xl border border-line bg-card p-4"
        >
          <View className="h-10 w-10 items-center justify-center rounded-xl bg-mist">
            <Feather name={a.icon} size={18} color="#1e3a8a" />
          </View>
          <View className="flex-1">
            <Text className="font-bold text-ink">{a.title}</Text>
            <Text className="mt-0.5 text-xs text-muted">{a.body}</Text>
          </View>
          <Feather name="chevron-right" size={18} color="#94a3b8" />
        </Pressable>
      ))}

      <Text className="mb-2 mt-6 px-1 text-[11px] font-black uppercase tracking-[0.12em] text-muted">
        Company
      </Text>
      <View className="flex-row gap-2">
        <Pressable
          onPress={() => navigation.push("About")}
          className="flex-1 rounded-2xl border border-line bg-card p-4"
          accessibilityRole="button"
          accessibilityLabel="About"
        >
          <Feather name="info" size={18} color="#1e3a8a" />
          <Text className="mt-2 font-bold text-ink">About</Text>
        </Pressable>
        <Pressable
          onPress={() => navigation.push("Contact")}
          className="flex-1 rounded-2xl border border-line bg-card p-4"
          accessibilityRole="button"
          accessibilityLabel="Contact"
        >
          <Feather name="phone" size={18} color="#1e3a8a" />
          <Text className="mt-2 font-bold text-ink">Contact</Text>
        </Pressable>
      </View>

      {!isSignedIn ? (
        <Text className="mt-6 text-center text-xs text-muted">
          Devices stay on this phone until you sign in.
        </Text>
      ) : null}
    </ScrollView>
  );
}

function Pill({ label }: { label: string }) {
  return (
    <View className="rounded-full bg-white/15 px-3 py-1">
      <Text className="text-[10px] font-black uppercase tracking-wide text-white">
        {label}
      </Text>
    </View>
  );
}
