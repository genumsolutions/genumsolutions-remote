import React, {
  useCallback,
  useEffect,
  useState,
} from "react";
import { 
  fetchRobotSettings,
  saveRobotSetting,
  deleteRobotSetting,
  type RobotSettingRow,
} from "../services/robotSettingsService";
import { 
  fetchKnownDevices,
  renameDevice,
  editDevice,
  forgetDevice,
  pushLocalDevicesToCloud,
  type KnownDevice,
} from "../services/deviceProfileRegistryService";
import { feedbackTap } from "../services/hapticsService";
import { 
  fetchUserCrashReports,
  type UserCrashReport,
} from "../services/crashReportService";

// Remove cart and productService imports - they belong in shop app

type DraftPair = { key: string; value: string };

function parseValue(raw: string): string | number | boolean {
  const trimmed = raw.trim();
  if (trimmed === "true") return true;
  if (trimmed === "false") return false;
  if (trimmed !== "" && !Number.isNaN(Number(trimmed))) return Number(trimmed);
  return trimmed;
}

// Remove cart and productService related state - remote app focuses on device control

export function useApp() {
  // Simplified - remote app context focuses on device/connection state
  return {
    user: null,
    isSignedIn: false,
    isPro: false,
    carModes: [] as any[],
    setCarModes: useState([])[1],
  };
}