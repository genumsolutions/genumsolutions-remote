// =====================================================================
// LearningScreen (Learning tab content) - the Remote app's Learning tab.
//
// Surfaces the training programs, curriculum highlights and the
// yearly-package project catalog (26 hands-on projects) so a learner can
// browse what is taught, by age band and by project. Content is bundled
// (learning.ts) with the website's programs-data as the source of truth;
// the authoritative lists live in Supabase and can override later.
// =====================================================================
import React from "react";
import { ScrollView, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useAccentColor } from "../theme/accent";
import {
  trainingPrograms,
  curriculumHighlights,
  curriculumProjects,
  type TrainingProgram,
  type CurriculumHighlight,
  type CurriculumProject,
} from "../config/learning";

export function LearningScreen() {
  const accent = useAccentColor();
  return (
    <ScrollView className="flex-1 bg-surface" contentContainerStyle={{ paddingBottom: 32 }}>
      <View className="px-5 pt-6">
        <Text className="text-xs font-black uppercase tracking-[0.24em] text-navy">
          Learning
        </Text>
        <Text className="mt-2 font-display text-2xl font-bold tracking-tight text-ink">
          Build, test, and understand.
        </Text>
        <Text className="mt-3 text-base leading-7 text-muted">
          Training programs, age-banded curriculum and a catalog of hands-on
          projects you can build with GENUM kits.
        </Text>
      </View>

      {/* Training programs */}
      <View className="px-5 pt-6">
        <Text className="text-xs font-black uppercase tracking-widest text-navy">
          Training programs
        </Text>
        <View className="mt-3 gap-3">
          {trainingPrograms.map((p: TrainingProgram) => (
            <View key={p.title} className="rounded-2xl border border-line bg-card p-4">
              <Text className="text-base font-bold text-ink">{p.title}</Text>
              <Text className="mt-1 text-xs font-semibold text-muted">{p.audience}</Text>
              <Text className="mt-2 text-sm leading-6 text-muted">{p.description}</Text>
              <View className="mt-3 flex-row flex-wrap gap-2">
                <Text className="rounded-full bg-mist px-2.5 py-1 text-[11px] font-bold text-muted">
                  {p.duration}
                </Text>
                <Text className="rounded-full bg-mist px-2.5 py-1 text-[11px] font-bold text-muted">
                  {p.outcome}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Curriculum highlights */}
      <View className="px-5 pt-6">
        <Text className="text-xs font-black uppercase tracking-widest text-navy">
          Curriculum by age
        </Text>
        <View className="mt-3 gap-3">
          {curriculumHighlights.map((c: CurriculumHighlight) => (
            <View key={c.ageBand} className="rounded-2xl border border-line bg-card p-4">
              <Text className="text-base font-bold text-ink">{c.ageBand}</Text>
              <View className="mt-2 flex-row flex-wrap gap-2">
                {c.items.map((item) => (
                  <Text
                    key={item}
                    className="rounded-full bg-mist px-2.5 py-1 text-[11px] font-bold text-muted"
                  >
                    {item}
                  </Text>
                ))}
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Project catalog */}
      <View className="px-5 pt-6">
        <Text className="text-xs font-black uppercase tracking-widest text-navy">
          Project catalog ({curriculumProjects.length})
        </Text>
        <Text className="mt-1 text-sm text-muted">
          Hands-on projects learners build, from sensors to robots to drones.
        </Text>
        <View className="mt-3 gap-3">
          {curriculumProjects.map((p: CurriculumProject) => (
            <View key={p.id} className="rounded-2xl border border-line bg-card p-4">
              <View className="flex-row items-center gap-2">
                <Feather name="book-open" size={16} color={accent} />
                <Text className="flex-1 text-base font-bold text-ink">{p.title}</Text>
              </View>
              <Text className="mt-2 text-sm leading-6 text-muted">{p.description}</Text>
              {p.materials ? (
                <Text className="mt-2 text-[11px] leading-4 text-muted">
                  Materials: {p.materials}
                </Text>
              ) : null}
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
