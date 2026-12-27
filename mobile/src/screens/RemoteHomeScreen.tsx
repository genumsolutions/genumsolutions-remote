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
import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import { useAccentColor } from "../theme/accent";
import { useApp } from "../context/AppContext";
import { company } from "../config/company";
import type { RootStackParamList } from "../navigation/types";
import { PROJECT_REGISTRY } from "../config/project-registry";
import { fetchKnownDevices } from "../services/deviceProfileRegistryService";
import { fetchUserCrashReports } from "../services/crashReportService";

type Nav = NativeStackNavigationProp<RootStackParamList>;
type IconName = ComponentProps<typeof Feather>["name"];

// AUDIT-2026-12-09 (R-12): the "Built for the bench" link-guarantee grid and
// the footer note were a second, static explanation of connection behaviour
// that the Control panel / Remote deck already owns live. Removed from Home:
// this page is a launcher, not a feature brochure.

export function RemoteHomeScreen() {
  const navigation = useNavigation<Nav>();
  const accent = useAccentColor();
  const { isSignedIn, user, isPro, isStaff, setAuthSheetOpen } = useApp();
  // Phase 6C: Ecosystem & App Summary data.
  const [savedRobots, setSavedRobots] = useState(0);
  const [crashReports, setCrashReports] = useState(0);
  useEffect(() => {
    let active = true;
    void fetchKnownDevices()
      .then((r) => {
        if (active) setSavedRobots(r.devices.length);
      })
      .catch(() => undefined);
    if (user?.id) {
      void fetchUserCrashReports(user.id)
        .then((rows) => {
          if (active) setCrashReports(rows.length);
        })
        .catch(() => undefined);
    }
    return () => {
      active = false;
    };
  }, [user?.id]);
  const builtCount = PROJECT_REGISTRY.filter((p) => p.status === "built").length;
  const upcomingCount = PROJECT_REGISTRY.filter((p) => p.status === "coming-soon").length;
  const categoryCount = new Set(PROJECT_REGISTRY.map((p) => p.category)).size;

  // AUDIT-2026-12-09 (R-13): "Control panel" was listed here as well as the
  // hero's "Open control panel" button and the Projects tab — three entries to
  // the same deck. The hero owns that action; Start here keeps the two routes
  // that exist nowhere else on Home.
  // AUDIT: home is a launcher — keep only actions that exist nowhere else
  // on Home. "Connect a device" lives in the hero; "Command decks" live in
  // the Projects/Tools tab. Avoid duplicating those sections here.
  const quickActions: {
    icon: IconName;
    title: string;
    body: string;
    onPress: () => void;
  }[] = [
    {
      icon: "sliders",
      title: "Robot profiles",
      body: "Names, codes and saved preferences.",
      onPress: () =>
        navigation.navigate("UserPreferences"),
    },
    {
      icon: "book-open",
      title: "Learning",
      body: "Training programs and curriculum.",
      onPress: () => navigation.navigate("Main", { screen: "Learning" } as never),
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
            <Feather name="radio" size={24} color="#93c5fd" />
          </View>

          <View className="flex-row items-center gap-2">
            <View className="h-1.5 w-1.5 rounded-full bg-blue-300" />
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
            <Feather name="target" size={16} color="#1e3a8a" />
            <Text className="text-sm font-black text-navy">Open control panel</Text>
            <Feather name="arrow-right" size={16} color="#1e3a8a" />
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

      {/* ---- Ecosystem & App Summary (Phase 6C) ---- */}
      <View className="mx-4 mt-6 rounded-2xl border border-line bg-card p-4">
        <Text className="text-[11px] font-black uppercase tracking-[.18em] text-muted">
          Ecosystem & App Summary
        </Text>
        <View className="mt-3 flex-row flex-wrap gap-2">
          <SummaryTile label="Saved robots" value={String(savedRobots)} />
          <SummaryTile label="Built projects" value={String(builtCount)} />
          <SummaryTile label="Upcoming" value={String(upcomingCount)} />
          <SummaryTile label="Categories" value={String(categoryCount)} />
          <SummaryTile label="Health reports" value={String(crashReports)} />
        </View>
        <Text className="mt-3 text-[11px] leading-4 text-muted">
          {savedRobots > 0
            ? `Last active device: ${user?.name || "your saved garage"} · ${crashReports > 0 ? "check Logs for resets" : "no crash reports"}`
            : "No saved device yet. Connect a device to build your garage."}
        </Text>
        <View className="mt-3 flex-row flex-wrap gap-2">
          <SummaryLink
            label="Control Panel"
            onPress={() => navigation.navigate("Tools")}
          />
          <SummaryLink
            label="User Preferences"
            onPress={() => navigation.navigate("UserPreferences")}
          />
          <SummaryLink
            label="Learning"
            onPress={() => navigation.navigate("Main", { screen: "Learning" } as never)}
          />
          {isStaff ? (
            <SummaryLink label="Admin" onPress={() => navigation.navigate("Admin")} />
          ) : null}
        </View>
      </View>

    </ScrollView>
  );
}

function SummaryTile({ label, value }: { label: string; value: string }) {
  return (
    <View className="min-w-[92px] flex-1 rounded-xl border border-line bg-surface px-3 py-2">
      <Text className="text-lg font-black text-ink">{value}</Text>
      <Text className="text-[10px] font-bold uppercase tracking-wide text-muted">
        {label}
      </Text>
    </View>
  );
}

function SummaryLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="rounded-full border border-line px-3 py-1.5 active:opacity-70"
    >
      <Text className="text-[11px] font-bold text-navy">{label}</Text>
    </Pressable>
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
      ? "bg-blue-400/20 text-blue-100"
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
