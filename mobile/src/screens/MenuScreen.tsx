// =====================================================================
// MenuScreen - the Remote app's settings hub.
//
// Remote menu: control destinations, app preferences, journal, staff tools
// and the legal documents every install needs. (Journal + Learning now live
// in this app too.)
// =====================================================================
import React, { useCallback, useEffect, useState } from "react";
import {
  Linking,
  ScrollView,
  Text,
  View,
  Pressable,
  Switch,
} from "react-native";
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
import { useAccentColor } from "../theme/accent";
import { installedAppVersion } from "../services/updateService";
import { company } from "../config/company";

type IconName = ComponentProps<typeof Feather>["name"];

export function MenuScreen() {
  const accent = useAccentColor();
  const navigation = useNavigation<any>();
  const { isStaff, themeMode, setThemeMode, refreshProfile } = useApp();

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
      <MenuGroup title="Account">
        <MenuItem
          icon="user"
          label="My account"
          hint="Profile, sign-in and session"
          onPress={() => navigation.push("Account")}
        />
      </MenuGroup>

      <MenuGroup title="App">
        <MenuItem
          icon="sliders"
          label="User preferences"
          hint="Saved robot profiles and device history"
          onPress={() => navigation.push("UserPreferences")}
        />
        <MenuItem
          icon="download"
          label="App updates"
          hint="Check for a newer Remote build"
          onPress={() => navigation.push("Update")}
        />
        <MenuItem
          icon={
            themeMode === "light"
              ? "sun"
              : themeMode === "cockpit"
                ? "radio"
                : "moon"
          }
          label="Theme"
          hint={`Cockpit is the default · currently ${themeMode}`}
          onPress={() =>
            setThemeMode(
              themeMode === "cockpit"
                ? "light"
                : themeMode === "light"
                  ? "dark"
                  : "cockpit",
            )
          }
          right={
            <Text className="rounded-full bg-mist px-2.5 py-1 text-[11px] font-black uppercase tracking-wide text-muted">
              {themeMode}
            </Text>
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
            /* AUDIT-2026-12-09 (R-07): the blue accent below is what NATIVE
               renders. The web preview shows a teal thumb because
               react-native-web reads `activeTrackColor`, which React Native's
               SwitchProps does not type — a preview-only artifact, not a
               device bug, so the native prop stays as the source of truth. */
            <Switch
              value={hapticsOn}
              onValueChange={(on) => {
                setHapticsOn(on);
                void setHapticsEnabled(on);
              }}
              trackColor={{ false: "#cbd5e1", true: accent }}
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
                trackColor={{ false: "#cbd5e1", true: accent }}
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

      {/* AUDIT-2026-12-09 (R-09): the remote Menu had no Help, About or
          Legal entries, so a user could only reach the policies by deep link.
          "Help & support" opens the company mailbox; About carries the real
          installed version (native build, not the JS constant). */}
      <MenuGroup title="Content">
        <MenuItem
          icon="book-open"
          label="Journal"
          hint="Tutorials, field notes and industry observations"
          onPress={() => navigation.push("Journal")}
        />
      </MenuGroup>

      <MenuGroup title="Support & legal">
        <MenuItem
          icon="mail"
          label="Help & support"
          hint={company.email}
          onPress={() => void Linking.openURL(`mailto:${company.email}`)}
        />
        <MenuItem
          icon="shield"
          label="Privacy policy"
          onPress={() => navigation.push("Legal", { doc: "privacy" })}
        />
        <MenuItem
          icon="file-text"
          label="Terms of service"
          onPress={() => navigation.push("Legal", { doc: "terms" })}
        />
        <MenuItem
          icon="info"
          label="About GENUM Remote"
          hint={`Version ${installedAppVersion()} · ${company.shortName}`}
          onPress={() => navigation.push("About")}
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
