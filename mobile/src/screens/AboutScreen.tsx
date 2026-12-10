// =====================================================================
// AboutScreen — GENUM Solutions REMOTE app.
//
// The remote app previously had no About surface: the Menu entry was a
// MenuItem with no onPress, so tapping "About GENUM Remote" did nothing.
// This screen carries the company identity, the installed version, the
// control-app scope, and the same legal/support links as the other apps.
// =====================================================================
import React, { useEffect, useState } from "react";
import {
  Linking,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getCompany } from "../services/companyService";
type Company = Awaited<ReturnType<typeof getCompany>>;
import { installedAppVersion } from "../services/updateService";
import type { RootStackParamList } from "../navigation/types";
import { useAccentColor } from "../theme/accent";

type Nav = NativeStackNavigationProp<RootStackParamList, "About">;

export function AboutScreen() {
  const accent = useAccentColor();
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const [company, setCompany] = useState<Company | null>(null);

  useEffect(() => {
    void getCompany().then(setCompany).catch(() => null);
  }, []);

  const c = company;

  return (
    <ScrollView
      className="flex-1 bg-surface"
      contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 24) }}
    >
      <View className="px-5 pt-6">
        <Text className="text-xs font-black uppercase tracking-[0.18em] text-navy">
          About GENUM
        </Text>
        <Text className="mt-2 font-display text-2xl font-bold tracking-tight text-ink">
          {c?.name ?? "GENUM Solutions"}
        </Text>
        <Text className="mt-1 text-sm leading-6 text-muted">
          {c?.shortName ?? "GENUM Remote"} · control app
        </Text>
      </View>

      <View className="mx-5 mt-6 rounded-2xl border border-line bg-card p-5">
        <Text className="text-xs font-black uppercase tracking-widest text-muted">
          Installed version
        </Text>
        <Text className="mt-2 font-display text-xl font-bold text-ink">
          {installedAppVersion()}
        </Text>
        <Text className="mt-1 text-xs text-muted">
          {c?.address ?? "Kathmandu, Nepal"}
        </Text>
      </View>

      <View className="mx-5 mt-6 rounded-2xl border border-line bg-card p-5">
        <Text className="text-xs font-black uppercase tracking-widest text-muted">
          What this app does
        </Text>
        <Text className="mt-2 text-sm leading-6 text-ink">
          GENUM Remote talks to GENUM hardware over Bluetooth and Wi-Fi: drive,
          telemetry, profiles and diagnostics. Shopping, projects, services and
          support live in the GENUM Solutions Shop app.
        </Text>
      </View>

      <View className="mx-5 mt-6 gap-2">
        {c?.email ? (
          <Pressable
            onPress={() => void Linking.openURL(`mailto:${c.email}`)}
            className="flex-row items-center justify-between rounded-2xl border border-line bg-card px-4 py-3 active:opacity-70"
          >
            <View className="flex-row items-center gap-3">
              <Feather name="mail" size={16} color={accent} />
              <Text className="text-sm font-bold text-ink">Help & support</Text>
            </View>
            <Feather name="chevron-right" size={16} color="#94a3b8" />
          </Pressable>
        ) : null}
        <Pressable
          onPress={() => navigation.navigate("Legal", { doc: "privacy" })}
          className="flex-row items-center justify-between rounded-2xl border border-line bg-card px-4 py-3 active:opacity-70"
        >
          <View className="flex-row items-center gap-3">
            <Feather name="shield" size={16} color={accent} />
            <Text className="text-sm font-bold text-ink">Privacy policy</Text>
          </View>
          <Feather name="chevron-right" size={16} color="#94a3b8" />
        </Pressable>
        <Pressable
          onPress={() => navigation.navigate("Legal", { doc: "terms" })}
          className="flex-row items-center justify-between rounded-2xl border border-line bg-card px-4 py-3 active:opacity-70"
        >
          <View className="flex-row items-center gap-3">
            <Feather name="file-text" size={16} color={accent} />
            <Text className="text-sm font-bold text-ink">Terms of service</Text>
          </View>
          <Feather name="chevron-right" size={16} color="#94a3b8" />
        </Pressable>
        <Pressable
          onPress={() => navigation.navigate("Journal")}
          className="flex-row items-center justify-between rounded-2xl border border-line bg-card px-4 py-3 active:opacity-70"
        >
          <View className="flex-row items-center gap-3">
            <Feather name="book-open" size={16} color={accent} />
            <Text className="text-sm font-bold text-ink">Journal</Text>
          </View>
          <Feather name="chevron-right" size={16} color="#94a3b8" />
        </Pressable>
      </View>
    </ScrollView>
  );
}
