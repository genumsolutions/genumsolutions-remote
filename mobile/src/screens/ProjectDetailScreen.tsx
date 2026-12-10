// =====================================================================
// ProjectDetailScreen — the REMOTE app's project page.
//
// The Projects tab used to open a bare modal (image + description + price) with
// no page chrome, so a project on Remote did not read like the same project on
// Shop and Pro. This screen follows the Shop/Pro product detail layout: hero
// gallery with page dots, eyebrow, display title, body copy, indicative price,
// and the project facts (materials, overview, outcomes, deliverables) as cards,
// with one pinned "Request this package" bar.
//
// Remote has no cart and no Contact screen, so the CTA composes a mailto: for
// the company address — the same request a customer makes from the other apps.
// =====================================================================
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RouteProp } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getProductByIdWithSource } from "../services/productService";
import { getCompany } from "../services/companyService";
import { formatNPR } from "../lib/project-pricing";
import { galleryImages, type Product } from "../types";
import { getProductMedia } from "../lib/productMedia";
import type { RootStackParamList } from "../navigation/types";
import { useAccentColor } from "../theme/accent";

type Nav = NativeStackNavigationProp<RootStackParamList, "ProjectDetail">;
type Route = RouteProp<RootStackParamList, "ProjectDetail">;

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View className="mt-4 rounded-2xl border border-line bg-card p-4">
      <Text className="text-xs font-black uppercase tracking-widest text-muted">
        {title}
      </Text>
      <View className="mt-2">{children}</View>
    </View>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <View className="gap-1.5">
      {items.map((item) => (
        <View key={item} className="flex-row gap-2">
          <Text className="text-sm leading-6 text-navy">•</Text>
          <Text className="flex-1 text-sm leading-6 text-ink">{item}</Text>
        </View>
      ))}
    </View>
  );
}

export function ProjectDetailScreen() {
  const accent = useAccentColor();
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const insets = useSafeAreaInsets();
  // A horizontal pager needs a concrete width: `width: "100%"` collapses inside
  // a horizontal ScrollView on native and on the web build.
  const { width } = useWindowDimensions();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [email, setEmail] = useState("");

  useEffect(() => {
    let cancelled = false;
    void getProductByIdWithSource(route.params.id)
      .then((result) => {
        if (!cancelled) setProduct(result.product);
      })
      .catch(() => {
        if (!cancelled) setProduct(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [route.params.id]);

  useEffect(() => {
    void getCompany()
      .then((info) => setEmail(info.email || ""))
      .catch(() => null);
  }, []);

  const images = useMemo(() => {
    if (!product) return [];
    const list = galleryImages(product);
    return list.length ? list : [getProductMedia(product.category).src];
  }, [product]);

  const priceLabel =
    product?.priceLabel ||
    (product && product.price > 0 ? `From ${formatNPR(product.price)}` : "Request quote");

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-surface">
        <ActivityIndicator size="large" color={accent} />
      </View>
    );
  }

  if (!product) {
    return (
      <View className="flex-1 items-center justify-center bg-surface px-6">
        <Feather name="alert-circle" size={36} color="#94a3b8" />
        <Text className="mt-3 text-center text-sm text-muted">
          This project could not be loaded. Check the connection and try again.
        </Text>
        <Pressable
          onPress={() => navigation.goBack()}
          className="mt-4 rounded-full border border-line px-5 py-2"
        >
          <Text className="text-xs font-black text-ink">Go back</Text>
        </Pressable>
      </View>
    );
  }

  function requestPackage() {
    const subject = encodeURIComponent(`Project enquiry: ${product!.name}`);
    const body = encodeURIComponent(
      `Hello GENUM Solutions,\n\nI would like a quote for the ${product!.name} project package` +
        `${product!.sku ? ` (${product!.sku})` : ""}.\n\nThanks.`
    );
    const url = email ? `mailto:${email}?subject=${subject}&body=${body}` : "";
    if (!url) {
      navigation.navigate("Main", { screen: "Menu" });
      return;
    }
    void Linking.openURL(url).catch(() => navigation.navigate("Main", { screen: "Menu" }));
  }

  const eyebrow = [product.projectCategory || product.category, "Project package"]
    .filter(Boolean)
    .join(" · ")
    .toUpperCase();

  return (
    <View className="flex-1 bg-surface">
      <ScrollView
        contentContainerStyle={{ paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero gallery */}
        <View className="bg-mist">
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(event) => {
              setActiveImage(
                Math.round(event.nativeEvent.contentOffset.x / Math.max(width, 1))
              );
            }}
          >
            {images.map((uri) => (
              <View
                key={uri}
                style={{ width }}
                className="aspect-square items-center justify-center"
              >
                <Image
                  source={{ uri }}
                  className="h-full w-full"
                  resizeMode="cover"
                />
              </View>
            ))}
          </ScrollView>
          {images.length > 1 && (
            <View className="flex-row justify-center gap-1.5 pb-3">
              {images.map((uri, index) => (
                <View
                  key={`${uri}-dot`}
                  className={`h-1.5 rounded-full ${
                    index === activeImage ? "w-5 bg-navy" : "w-1.5 bg-line"
                  }`}
                />
              ))}
            </View>
          )}
        </View>

        <View className="px-5 pt-5">
          <Text className="text-[11px] font-black uppercase tracking-[0.14em] text-navy">
            {eyebrow}
          </Text>
          <Text className="mt-1 font-display text-2xl font-bold text-ink">
            {product.name}
          </Text>
          {product.note ? (
            <Text className="mt-2 text-sm leading-6 text-muted">{product.note}</Text>
          ) : null}
          <Text className="mt-4 text-sm leading-6 text-ink">
            {product.description || "No description available."}
          </Text>

          {/* Price — the same block Shop/Pro show for a package */}
          <View className="mt-5">
            <Text className="font-display text-2xl font-bold text-ink">
              {priceLabel}
            </Text>
            <Text className="mt-0.5 text-xs text-muted">
              indicative package estimate
            </Text>
          </View>

          {(product.estimatedDuration ||
            product.difficulty ||
            product.audience) && (
            <View className="mt-4 flex-row flex-wrap gap-2">
              {[
                product.estimatedDuration,
                product.difficulty,
                product.audience,
              ]
                .filter(Boolean)
                .map((value) => (
                  <Text
                    key={String(value)}
                    className="rounded-full border border-line bg-card px-3 py-1 text-[11px] font-bold text-ink"
                  >
                    {value}
                  </Text>
                ))}
            </View>
          )}

          {product.materialsRequired?.length ? (
            <Section title="Materials">
              <Bullets items={product.materialsRequired} />
            </Section>
          ) : null}

          {product.projectOverview ? (
            <Section title="Overview">
              <Text className="text-sm leading-6 text-ink">
                {product.projectOverview}
              </Text>
            </Section>
          ) : null}

          {product.objectives?.length ? (
            <Section title="Objectives">
              <Bullets items={product.objectives} />
            </Section>
          ) : null}

          {product.learningOutcomes?.length ? (
            <Section title="Learning outcomes">
              <Bullets items={product.learningOutcomes} />
            </Section>
          ) : null}

          {product.deliverables?.length ? (
            <Section title="What you get">
              <Bullets items={product.deliverables} />
            </Section>
          ) : null}

          {product.controlMethods?.length ? (
            <Section title="Control methods">
              <Bullets items={product.controlMethods} />
            </Section>
          ) : null}

          {product.specs?.length ? (
            <Section title="Specs">
              <Bullets items={product.specs} />
            </Section>
          ) : null}
        </View>
      </ScrollView>

      {/* Pinned CTA — mirrors Shop's quote bar */}
      <View
        className="absolute inset-x-0 bottom-0 border-t border-line bg-card"
        style={{ paddingBottom: Math.max(insets.bottom, 10) }}
      >
        <View className="flex-row items-center gap-3 px-5 py-3">
          <View className="min-w-0 flex-1">
            <Text className="text-[11px] font-black uppercase tracking-widest text-muted">
              Package
            </Text>
            <Text className="text-sm font-bold text-ink" numberOfLines={1}>
              {priceLabel}
            </Text>
          </View>
          <Pressable
            onPress={requestPackage}
            accessibilityRole="button"
            accessibilityLabel="Request this package"
            className="flex-row items-center gap-2 rounded-full bg-navy px-5 py-3.5 active:opacity-80"
          >
            <Text className="text-sm font-bold text-white">
              Request this package
            </Text>
            <Feather name="arrow-up-right" size={15} color="#ffffff" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
