// =====================================================================
// RemoteProjectsScreen — the REMOTE app's "Projects" tab.
//
// Shows the project packages GENUM has built (the same catalog the admin
// panel's Projects tab and the website /projects page list), instead of the
// control deck. The control deck is still reachable via Home's
// "Open control panel" button and the stacked Tools route.
// =====================================================================
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import { Feather } from "@expo/vector-icons";
import { getProducts } from "../services/productService";
import { type Product } from "../types";

import { useAccentColor } from "../theme/accent";

export function RemoteProjectsScreen() {
  const accent = useAccentColor();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Product | null>(null);

  const load = useCallback(async (asRefresh = false) => {
    if (asRefresh) setRefreshing(true);
    try {
      const prods = await getProducts();
      setProducts(prods);
    } catch {
      // keep previous data
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const allProjects = useMemo(
    () =>
      products.filter((p) => {
        if (p.active === false) return false;
        const type = String(p.productType ?? "").trim().toLowerCase();
        const cat = String(p.category ?? "").trim().toLowerCase();
        return (
          type === "project package" ||
          cat === "pre-packaged kits" ||
          cat === "prepackaged kits"
        );
      }),
    [products],
  );

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return allProjects;
    return allProjects.filter((p) =>
      `${p.name ?? ""} ${p.note ?? ""} ${p.description ?? ""}`
        .toLowerCase()
        .includes(needle),
    );
  }, [allProjects, query]);

  const openProject = useCallback((p: Product) => {
    setSelected(p);
  }, []);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-surface">
        <ActivityIndicator size="large" color={accent} />
      </View>
    );
  }

  return (
    <>
    <View className="flex-1 bg-surface">
      <View className="px-4 pt-4">
        <View className="flex-row items-center rounded-xl border border-line bg-card px-3">
          <Feather name="search" size={16} color="#64748b" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search projects"
            placeholderTextColor="#94a3b8"
            autoCapitalize="none"
            className="flex-1 px-2 py-2.5 text-sm text-ink"
          />
          {query.length > 0 && (
            <Pressable
              onPress={() => setQuery("")}
              accessibilityLabel="Clear search"
              className="p-1 active:opacity-60"
            >
              <Feather name="x" size={16} color="#64748b" />
            </Pressable>
          )}
        </View>
      </View>
      <FlatList
        data={visible}
        keyExtractor={(p) => p.id}
        numColumns={2}
        columnWrapperStyle={{ gap: 12, paddingHorizontal: 16 }}
        contentContainerStyle={{ paddingBottom: 24, paddingTop: 12 }}
        refreshing={refreshing}
        onRefresh={() => load(true)}
        ListHeaderComponent={
          <View className="px-4 pb-2">
            <Text className="text-[11px] font-black uppercase tracking-[.18em] text-muted">
              Projects GENUM has built
            </Text>
            <Text className="mt-1 text-xs text-muted">
              Tap a project to view its details.
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View className="items-center py-16">
            <Feather name="inbox" size={40} color="#cbd5e1" />
            <Text className="mt-3 text-sm text-muted">
              No projects found.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View className="mb-3 flex-1">
            <Pressable
              onPress={() => openProject(item)}
              accessibilityRole="button"
              accessibilityLabel={`Open ${item.name}`}
              className="overflow-hidden rounded-2xl border border-line bg-card active:opacity-80"
            >
              {item.image ? (
                <Image
                  source={{ uri: item.image }}
                  className="h-28 w-full bg-mist"
                  resizeMode="cover"
                />
              ) : (
                <View className="h-28 w-full items-center justify-center bg-mist">
                  <Feather name="layers" size={28} color="#94a3b8" />
                </View>
              )}
              <View className="p-3">
                <Text
                  numberOfLines={2}
                  className="font-bold text-ink"
                >
                  {item.name}
                </Text>
                {item.projectCategory ? (
                  <Text numberOfLines={1} className="mt-0.5 text-[11px] text-muted">
                    {item.projectCategory}
                  </Text>
                ) : null}
                <Text className="mt-1 text-xs font-bold text-navy">
                  {item.priceLabel || "Request quote"}
                </Text>
              </View>
            </Pressable>
          </View>
        )}
      />
    </View>
    <Modal
      visible={selected !== null}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setSelected(null)}
    >
      {selected ? (
        <View className="flex-1 bg-surface">
          <View className="flex-row items-center justify-between border-b border-line bg-card px-4 py-3">
            <Text className="text-base font-bold text-ink" numberOfLines={1}>
              {selected.name}
            </Text>
            <Pressable
              onPress={() => setSelected(null)}
              accessibilityLabel="Close"
              className="h-9 w-9 items-center justify-center rounded-full bg-mist active:opacity-60"
            >
              <Feather name="x" size={18} color="#0f172a" />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={{ padding: 16 }}>
            {selected.image ? (
              <Image
                source={{ uri: selected.image }}
                className="mb-4 h-56 w-full rounded-2xl bg-mist"
                resizeMode="cover"
              />
            ) : null}
            {selected.projectCategory ? (
              <Text className="mb-2 text-xs font-black uppercase tracking-widest text-navy">
                {selected.projectCategory}
              </Text>
            ) : null}
            <Text className="text-sm leading-6 text-ink">
              {selected.description || selected.note || "No description available."}
            </Text>
            {selected.materialsRequired && selected.materialsRequired.length ? (
              <View className="mt-4 rounded-2xl border border-line bg-card p-4">
                <Text className="text-xs font-black uppercase tracking-widest text-muted">
                  Materials
                </Text>
                <Text className="mt-2 text-sm leading-6 text-ink">
                  {selected.materialsRequired.join(", ")}
                </Text>
              </View>
            ) : null}
            {selected.projectOverview ? (
              <View className="mt-4 rounded-2xl border border-line bg-card p-4">
                <Text className="text-xs font-black uppercase tracking-widest text-muted">
                  Overview
                </Text>
                <Text className="mt-2 text-sm leading-6 text-ink">
                  {selected.projectOverview}
                </Text>
              </View>
            ) : null}
            <Text className="mt-4 text-lg font-black text-navy">
              {selected.priceLabel || "Request quote"}
            </Text>
          </ScrollView>
        </View>
      ) : null}
    </Modal>
    </>
  );
}
