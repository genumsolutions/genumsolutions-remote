// =====================================================================
// RemoteProjectsScreen — the REMOTE app's "Projects" tab.
//
// Mirrors the pro app's ProjectsScreen (U-47): one unified grid of project
// packages with the six owner-named categories as a filter, coming-soon flags
// for empty categories, search, pagination. The control deck is still reachable
// via Home's "Open control panel" button and the stacked Tools route.
//
// Remote has no ProductDetail route, so tapping a card opens a detail modal
// instead of navigating to a detail page.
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
import { getProjectCategories } from "../services/projectCategoryService";
import { CategoryDropdown } from "../components/CategoryDropdown";
import { PagePager } from "../components/PagePager";
import { galleryImages, type Product } from "../types";
import { getProductMedia } from "../lib/productMedia";

import { useAccentColor } from "../theme/accent";

type CategoryEntry = { id: string; name: string };

export function RemoteProjectsScreen() {
  const accent = useAccentColor();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Product | null>(null);

  const pageSize = 8;

  const load = useCallback(async (asRefresh = false) => {
    if (asRefresh) setRefreshing(true);
    try {
      const [prods, cats] = await Promise.all([
        getProducts(),
        getProjectCategories(),
      ]);
      setProducts(prods);
      setCategories(cats.map((c) => ({ id: c.name, name: c.name })));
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

  useEffect(() => {
    setPage(1);
  }, [category, query]);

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
    return allProjects.filter((p) => {
      if (category !== "All") {
        const selected = category.trim().toLowerCase();
        const pc = String(p.projectCategory ?? "").trim().toLowerCase();
        if (pc !== selected) return false;
      }
      if (!needle) return true;
      return `${p.name ?? ""} ${p.note ?? ""} ${p.description ?? ""}`
        .toLowerCase()
        .includes(needle);
    });
  }, [allProjects, category, query]);

  const categoryOptions = useMemo(() => {
    const present = new Set(
      allProjects.map((p) => p.projectCategory).filter(Boolean),
    );
    return categories.map((c) => ({
      ...c,
      comingSoon: !present.has(c.name),
    }));
  }, [categories, allProjects]);

  const totalPages = Math.max(1, Math.ceil(visible.length / pageSize));
  const pageItems = visible.slice((page - 1) * pageSize, page * pageSize);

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
        {/* Search */}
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

        {/* Project-category filter (the six owner categories) */}
        {categoryOptions.length > 0 && (
          <View className="px-4 pb-2 pt-3">
            <CategoryDropdown
              value={
                category === "All"
                  ? `All categories (${visible.length})`
                  : category
              }
              options={[
                `All categories (${visible.length})`,
                ...categoryOptions.map(
                  (c) => `${c.name}${c.comingSoon ? " — coming soon" : ""}`,
                ),
              ]}
              onChange={(label) => {
                if (label.startsWith("All categories")) {
                  setCategory("All");
                  return;
                }
                const name = label.replace(" — coming soon", "");
                setCategory(name);
              }}
              placeholder="All categories"
              title="Filter by project category"
            />
          </View>
        )}

        {/* Results — one grid, 2 per row, minimal cards */}
        <FlatList
          data={pageItems}
          keyExtractor={(p) => p.id}
          numColumns={2}
          columnWrapperStyle={{ gap: 12, paddingHorizontal: 16 }}
          contentContainerStyle={{ paddingBottom: 24 }}
          refreshing={refreshing}
          onRefresh={() => load(true)}
          ListEmptyComponent={
            <View className="items-center py-16">
              <Feather name="inbox" size={40} color="#cbd5e1" />
              <Text className="mt-3 text-sm text-muted">
                No projects found matching your filters.
              </Text>
            </View>
          }
          ListFooterComponent={
            <PagePager
              page={page}
              totalPages={totalPages}
              onPage={setPage}
              label="listing"
              totalItems={visible.length}
            />
          }
          renderItem={({ item }) => (
            <View className="mb-3 flex-1">
              <Pressable
                onPress={() => setSelected(item)}
                accessibilityRole="button"
                accessibilityLabel={`Open ${item.name}`}
                className="overflow-hidden rounded-2xl border border-line bg-card active:opacity-70"
              >
                <View className="aspect-square w-full items-center justify-center bg-mist">
                  <Image
                    source={{
                      uri:
                        galleryImages(item)[0] ??
                        getProductMedia(item.category).src,
                    }}
                    className="h-full w-full"
                    resizeMode="contain"
                  />
                </View>
                <View className="p-3">
                  <Text numberOfLines={2} className="font-bold text-ink">
                    {item.name}
                  </Text>
                  <Text className="mt-1 text-xs font-bold text-navy">
                    {item.priceLabel || "Request quote"}
                  </Text>
                </View>
              </Pressable>
            </View>
          )}
        />
      </View>

      {/* Detail modal */}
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
              <Image
                source={{
                  uri:
                    galleryImages(selected)[0] ??
                    getProductMedia(selected.category).src,
                }}
                className="mb-4 h-56 w-full rounded-2xl bg-mist"
                resizeMode="cover"
              />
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
