// =====================================================================
// AccountScreen - the Remote app's account page.
//
// Split 2026-12-06: this app has no storefront, so orders, collections,
// support threads and the newsletter opt-in stay in genumsolutions-shop.
// What remains is what a remote user needs: identity/role, an admin entry
// for staff, the device garage, editable profile details and sign out.
// =====================================================================
import React, { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";
import { useApp } from "../context/AppContext";
import { updateProfile } from "../services/orderService";
import { logger } from "../services/logger";
import DeviceGarageCard from "../components/tools/DeviceGarageCard";
import { useAccentColor } from "../theme/accent";

export function AccountScreen() {
  const accent = useAccentColor();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    user,
    isSignedIn,
    isAdmin,
    isStaff,
    isOwner,
    isPro,
    signOut,
    setAuthSheetOpen,
    refreshProfile,
  } = useApp();
  const [editingProfile, setEditingProfile] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState(user?.address || "");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  // A role promotion (website Users tab) must surface here without a re-login.
  useFocusEffect(
    useCallback(() => {
      void refreshProfile();
    }, [refreshProfile]),
  );

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setPhone(user.phone || "");
      setAddress(user.address || "");
    }
  }, [user]);

  const initials = (user?.name || "U")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  async function saveProfile() {
    setProfileSaving(true);
    setProfileSaved(false);
    try {
      await updateProfile(user?.id || "", { name, phone, address });
      setProfileSaved(true);
      setEditingProfile(false);
    } catch (error) {
      logger.error("account", "save profile failed", error);
    } finally {
      setProfileSaving(false);
    }
  }

  if (!isSignedIn) {
    return (
      <View className="flex-1 items-center justify-center bg-surface px-8">
        <View className="h-16 w-16 items-center justify-center rounded-full bg-navy">
          <Feather name="user" size={26} color="#ffffff" />
        </View>
        <Text className="mt-4 font-display text-xl font-bold text-ink">
          Sign in to your account
        </Text>
        <Text className="mt-1 text-center text-sm text-muted">
          Your garage, robot profiles and preferences stay with your GENUM
          account.
        </Text>
        <Pressable
          onPress={() => setAuthSheetOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="Sign in"
          className="mt-6 w-full max-w-xs items-center rounded-full bg-navy py-3"
        >
          <Text className="font-bold text-white">Sign in</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-surface"
      contentContainerStyle={{ paddingBottom: 32 }}
    >
      <View className="px-4 pt-4">
        {/* ---- Identity ---- */}
        <View className="overflow-hidden rounded-3xl bg-navy p-5">
          <View className="flex-row items-center">
            <View className="h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/15">
              <Text className="text-base font-black text-white">{initials}</Text>
            </View>
            <View className="ml-3 min-w-0 flex-1">
              <Text className="text-[10px] font-black uppercase tracking-[.2em] text-white/60">
                GENUM Remote account
              </Text>
              <Text numberOfLines={1} className="mt-0.5 font-display text-xl font-bold text-white">
                {user?.name || "GENUM user"}
              </Text>
              <Text numberOfLines={1} className="mt-0.5 text-sm text-white/70">
                {user?.email}
              </Text>
            </View>
          </View>
          <View className="mt-4 flex-row flex-wrap gap-2">
            <View className="rounded-full bg-white/15 px-3 py-1">
              <Text className="text-[10px] font-black uppercase tracking-wide text-white">
                {isPro ? "Full access" : "Free"}
              </Text>
            </View>
            {isStaff ? (
              <View className="rounded-full bg-gold/25 px-3 py-1">
                <Text className="text-[10px] font-black uppercase tracking-wide text-amber-100">
                  {isOwner ? "Owner" : isAdmin ? "Admin" : "Staff"}
                </Text>
              </View>
            ) : null}
            <View className="rounded-full bg-white/15 px-3 py-1">
              <Text className="text-[10px] font-black uppercase tracking-wide text-white">
                Synced
              </Text>
            </View>
          </View>
        </View>

        {/* ---- Staff entry ---- */}
        {isStaff ? (
          <Pressable
            onPress={() => navigation.push("Admin")}
            accessibilityRole="button"
            accessibilityLabel="Open admin dashboard"
            className="mt-4 flex-row items-center gap-3 rounded-2xl border border-line bg-card p-4 active:bg-mist"
          >
            <View className="h-10 w-10 items-center justify-center rounded-xl bg-navy/10">
              <Feather name="shield" size={18} color={accent} />
            </View>
            <View className="min-w-0 flex-1">
              <Text className="font-bold text-ink">Admin dashboard</Text>
              <Text className="mt-0.5 text-xs text-muted">
                Catalog, devices, users and site content.
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color="#94a3b8" />
          </Pressable>
        ) : null}

        {/* ---- Device garage ---- */}
        <View className="mt-5">
          <Text className="mb-2 px-1 text-[11px] font-black uppercase tracking-[.18em] text-muted">
            My device garage
          </Text>
          <DeviceGarageCard userId={user?.id ?? null} />
        </View>

        {/* ---- Profile details ---- */}
        <View className="mt-5 rounded-2xl border border-line bg-card p-4">
          <Text className="font-display text-lg font-bold text-ink">
            Your details
          </Text>
          <Text className="mt-1 text-sm text-muted">
            Used on service slips and when a device needs support.
          </Text>

          {!editingProfile ? (
            <View className="mt-3">
              <DetailRow icon="user" label="Name" value={user?.name || "—"} />
              <DetailRow icon="phone" label="Phone" value={user?.phone || "—"} />
              <DetailRow
                icon="map-pin"
                label="Address"
                value={user?.address || "—"}
              />
              <Pressable
                onPress={() => setEditingProfile(true)}
                accessibilityRole="button"
                accessibilityLabel="Edit profile"
                className="mt-3 self-start rounded-full border border-line px-4 py-2"
              >
                <Text className="text-xs font-bold text-navy">Edit details</Text>
              </Pressable>
            </View>
          ) : (
            <View className="mt-3">
              <FieldLabel>Name</FieldLabel>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Name"
                className="mb-3 mt-1 rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink"
              />
              <FieldLabel>Phone</FieldLabel>
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="Phone"
                keyboardType="phone-pad"
                className="mb-3 mt-1 rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink"
              />
              <FieldLabel>Address</FieldLabel>
              <TextInput
                value={address}
                onChangeText={setAddress}
                placeholder="Address"
                multiline
                className="mb-4 mt-1 rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink"
              />
              <View className="flex-row items-center gap-3">
                <Pressable
                  onPress={saveProfile}
                  disabled={profileSaving}
                  accessibilityRole="button"
                  accessibilityLabel="Save details"
                  className="rounded-full bg-gold px-5 py-2.5 disabled:opacity-60"
                >
                  <Text className="text-xs font-black text-ink">
                    {profileSaving ? "Saving…" : "Save details"}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setEditingProfile(false)}
                  accessibilityRole="button"
                  accessibilityLabel="Cancel editing"
                  className="rounded-full border border-line px-5 py-2.5"
                >
                  <Text className="text-xs font-bold text-ink">Cancel</Text>
                </Pressable>
                {profileSaved ? (
                  <Text className="text-xs font-bold text-success">Saved.</Text>
                ) : null}
              </View>
            </View>
          )}
        </View>

        {/* ---- Shortcuts ---- */}
        <View className="mt-5 flex-row gap-2">
          <Pressable
            onPress={() => navigation.push("UserPreferences")}
            accessibilityRole="button"
            accessibilityLabel="Open user preferences"
            className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-line bg-card py-3"
          >
            <Feather name="sliders" size={15} color={accent} />
            <Text className="text-xs font-bold text-navy">Preferences</Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.push("Update")}
            accessibilityRole="button"
            accessibilityLabel="Check for app updates"
            className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-line bg-card py-3"
          >
            <Feather name="download" size={15} color={accent} />
            <Text className="text-xs font-bold text-navy">App updates</Text>
          </Pressable>
        </View>

        <Pressable
          onPress={signOut}
          accessibilityRole="button"
          accessibilityLabel="Log out"
          className="mt-5 items-center rounded-full border border-danger/30 bg-card py-3"
        >
          <Text className="text-sm font-bold text-danger">Log out</Text>
        </Pressable>

        <Text className="mt-4 text-center text-[11px] leading-4 text-muted">
          Signed in as {user?.email}. Device links, telemetry and preferences
          stay on this account.
        </Text>
      </View>
    </ScrollView>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <Text className="text-xs font-bold uppercase tracking-wide text-muted">
      {children}
    </Text>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ComponentProps<typeof Feather>["name"];
  label: string;
  value: string;
}) {
  return (
    <View className="flex-row items-start gap-3 border-b border-line py-2.5 last:border-b-0">
      <Feather name={icon} size={14} color="#64748b" style={{ marginTop: 2 }} />
      <View className="min-w-0 flex-1">
        <Text className="text-[10px] font-black uppercase tracking-wide text-muted">
          {label}
        </Text>
        <Text className="mt-0.5 text-sm text-ink">{value}</Text>
      </View>
    </View>
  );
}
