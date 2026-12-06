// =====================================================================
// MenuScreen - the Remote app's settings hub.
//
// Split 2026-12-06: storefront and company pages (About, Contact, Journal,
// Open Tools) live in genumsolutions-shop. This menu only carries the remote
// surfaces: control destinations, app preferences, staff tools and the two
// legal documents every install needs.
// =====================================================================
import React, { useCallback, useEffect, useState } from "react";
import { ScrollView, Text, View, Pressable, Switch } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import type { ComponentProps, ReactNode } from "react";
import { useApp } from "../context/AppContext";
import {
  biometricsSupport,
  loadBiometricsPref,
  setBiometricsEnabled,
  type BiometricsSupport,
} from "../services/biometricsService";
import { loadHapticsPref, setHapticsEnabled } from "../services/hapticsService";

type IconName = ComponentProps<typeof Feather>["name"];

export function MenuScreen() {
  const navigation = useNavigation<any>();
  const { isStaff, isPro, themeMode, setThemeMode, refreshProfile } = useApp();

  const [hapticsOn, setHapticsOn] = useState(true);
  useEffect(() => {
    void loadHapticsPref().then(setHapticsOn);
  }, []);

  // Keep the staff-only Admin group honest after a role change on the website.
  useFocusEffect(
    useCallback(() => {
      void refreshProfile();
    }, [refreshProfile]),
  );

  // C7: biometric admin lock (staff only).
  const [bioSupport, setBioSupport] = useState<BiometricsSupport | null>(null);
  const [bioOn, setBioOn] = useState(false);
  const [bioBusy, setBioBusy] = useState(false);
  useEffect(() => {
    if (!isStaff) return;
    void (async () => {
      const support = await biometricsSupport();
      setBioSupport(support);
      if (support.supported) {
        setBioOn(await loadBiometricsPref());
      }
    })();
  }, [isStaff]);

  const toggleBiometrics = async (on: boolean) => {
    if (bioBusy) return;
    setBioBusy(true);
    try {
      const ok = await setBiometricsEnabled(on);
      setBioOn(ok);
    } finally {
      setBioBusy(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-surface"
      contentContainerStyle={{ paddingTop: 8, paddingBottom: 32 }}
    >
      <MenuGroup title="Control">
        <MenuItem
          icon="cpu"
          label="Control panel"
          hint="Machine catalog, live status and drive decks"
          onPress={() => navigation.push("Tools")}
        />
        <MenuItem
          icon="link"
          label="Device setup"
          hint="Bluetooth, Wi-Fi or the car's own hotspot"
          onPress={() => navigation.push("DeviceSetup")}
        />
        <MenuItem
          icon="sliders"
          label="User preferences"
          hint="Device garage and per-robot profiles"
          onPress={() => navigation.push("UserPreferences")}
          right={
            isPro ? undefined : (
              <View className="rounded-full bg-mist px-2 py-0.5">
                <Text className="text-[10px] font-black uppercase tracking-wide text-muted">
                  Pro
                </Text>
              </View>
            )
          }
        />
      </MenuGroup>

      <MenuGroup title="App">
        <MenuItem
          icon="download"
          label="App updates"
          hint="Check for a newer Remote build"
          onPress={() => navigation.push("Update")}
        />
        <MenuItem
          icon={themeMode === "dark" ? "moon" : "sun"}
          label="Dark theme"
          onPress={() => setThemeMode(themeMode === "dark" ? "light" : "dark")}
          right={
            <Switch
              value={themeMode === "dark"}
              onValueChange={(on) => setThemeMode(on ? "dark" : "light")}
              trackColor={{ false: "#cbd5e1", true: "#1e3a8a" }}
              thumbColor="#ffffff"
              accessibilityLabel="Toggle dark theme"
            />
          }
        />
        <MenuItem
          icon="zap"
          label="Haptic feedback"
          hint="Vibrate on taps, mode changes and confirmations"
          onPress={() => {
            setHapticsOn(!hapticsOn);
            void setHapticsEnabled(!hapticsOn);
          }}
          right={
            <Switch
              value={hapticsOn}
              onValueChange={(on) => {
                setHapticsOn(on);
                void setHapticsEnabled(on);
              }}
              trackColor={{ false: "#cbd5e1", true: "#1e3a8a" }}
              thumbColor="#ffffff"
              accessibilityLabel="Toggle haptic feedback"
            />
          }
        />
      </MenuGroup>

      {isStaff ? (
        <MenuGroup title="Security">
          <MenuItem
            icon="lock"
            label="Biometric admin lock"
            hint={
              bioSupport && !bioSupport.supported
                ? "Not available on this device — the lock is disabled"
                : "Face ID / fingerprint before opening the Admin screen"
            }
            right={
              <Switch
                value={bioOn && Boolean(bioSupport?.supported)}
                disabled={bioBusy || Boolean(bioSupport && !bioSupport.supported)}
                onValueChange={(on) => void toggleBiometrics(on)}
                trackColor={{ false: "#cbd5e1", true: "#1e3a8a" }}
                thumbColor="#ffffff"
                accessibilityLabel="Toggle biometric admin lock"
              />
            }
          />
        </MenuGroup>
      ) : null}

      {isStaff ? (
        <MenuGroup title="Admin">
          <MenuItem
            icon="settings"
            label="Admin dashboard"
            onPress={() => navigation.push("Admin")}
          />
        </MenuGroup>
      ) : null}

      <MenuGroup title="Legal">
        <MenuItem
          icon="shield"
          label="Privacy Policy"
          onPress={() => navigation.push("Legal", { doc: "privacy" })}
        />
        <MenuItem
          icon="file-text"
          label="Terms of Service"
          onPress={() => navigation.push("Legal", { doc: "terms" })}
        />
      </MenuGroup>

      <Text className="mt-6 px-5 text-center text-[11px] leading-4 text-muted">
        GENUM Remote controls GENUM hardware only. Shopping, projects and
        support live in the GENUM Solutions Shop app.
      </Text>
    </ScrollView>
  );
}

function MenuGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <View className="pt-4">
      <Text className="px-5 pb-2 text-xs font-black uppercase tracking-widest text-muted">
        {title}
      </Text>
      <View className="overflow-hidden rounded-2xl border border-line bg-card">
        {children}
      </View>
    </View>
  );
}

function MenuItem({
  icon,
  label,
  hint,
  onPress,
  right,
}: {
  icon: IconName;
  label: string;
  hint?: string;
  onPress?: () => void;
  right?: ReactNode;
}) {
  const content = (
    <>
      <View className="h-9 w-9 items-center justify-center rounded-lg bg-mist">
        <Feather name={icon} size={17} color="#64748b" />
      </View>
      <View className="ml-3 min-w-0 flex-1">
        <Text numberOfLines={1} className="text-base font-semibold text-ink">
          {label}
        </Text>
        {hint ? (
          <Text numberOfLines={2} className="mt-0.5 text-xs leading-4 text-muted">
            {hint}
          </Text>
        ) : null}
      </View>
      {right ??
        (onPress ? (
          <Feather name="chevron-right" size={18} color="#94a3b8" />
        ) : null)}
    </>
  );

  if (!onPress) {
    return (
      <View className="min-h-[48px] flex-row items-center px-4 py-2.5">
        {content}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="min-h-[48px] flex-row items-center border-b border-line px-4 py-2.5 last:border-b-0 active:bg-mist"
    >
      {content}
    </Pressable>
  );
}
