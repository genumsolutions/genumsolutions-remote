// =====================================================================
// RootNavigator - GENUM Solutions REMOTE app navigation tree.
//
// Split from genumsolutions-app (2026-12-06): identical to the original
// navigator minus the storefront routes, which live in
// genumsolutions-shop. Control routes are unchanged so this file stays
// mergeable with the original.
//
//   RootStack
//     ├─ Main   (swipeable pager: Home / Control / Menu)
//     └─ Tools, RemoteControl, DeviceSetup, DeviceConnection,
//        UserPreferences, OpenTools, Contact, About, Legal, Account,
//        Admin, Update
// =====================================================================
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { AdminScreen } from "../screens/AdminScreen";
import { AccountScreen } from "../screens/AccountScreen";
import { MenuScreen } from "../screens/MenuScreen";
import { RemoteHomeScreen } from "../screens/RemoteHomeScreen";
import { MainTabPager } from "./MainTabPager";
import { ContactScreen } from "../screens/ContactScreen";
import { AboutScreen } from "../screens/AboutScreen";
import { ToolsScreen } from "../screens/ToolsScreen";
import { RemoteControlScreen } from "../screens/RemoteControlScreen";
import { DeviceSetupScreen } from "../screens/DeviceSetupScreen";
import { DeviceConnectionScreen } from "../screens/DeviceConnectionScreen";
import { UserPreferencesScreen } from "../screens/UserPreferencesScreen";
import { UpdateScreen } from "../screens/UpdateScreen";
import { OpenToolsScreen } from "../screens/OpenToolsScreen";
import { LegalScreen } from "../screens/LegalScreen";
import { FloatingRemoteButton } from "../components/FloatingRemoteButton";
import { withErrorBoundary } from "../components/withErrorBoundary";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { useNavigation } from "@react-navigation/native";
import type { RootStackParamList } from "./types";

// Each screen gets its own error boundary so a crash in one screen shows a
// friendly fallback instead of killing the whole app. Defined at module scope
// so component identity is stable across renders.
const MainTabsSafe = withErrorBoundary(MainTabs, "Main");
const HomeScreenSafe = withErrorBoundary(RemoteHomeScreen, "Home");
const MenuScreenSafe = withErrorBoundary(MenuScreen, "Menu");
const AccountScreenSafe = withErrorBoundary(AccountScreen, "Account");
const ContactScreenSafe = withErrorBoundary(ContactScreen, "Contact");
const AboutScreenSafe = withErrorBoundary(AboutScreen, "About");
const ToolsScreenSafe = withErrorBoundary(ToolsScreen, "Tools");
const RemoteControlScreenSafe = withErrorBoundary(
  RemoteControlScreen,
  "RemoteControl",
);
const DeviceSetupScreenSafe = withErrorBoundary(
  DeviceSetupScreen,
  "DeviceSetup",
);
const DeviceConnectionScreenSafe = withErrorBoundary(
  DeviceConnectionScreen,
  "DeviceConnection",
);
const AdminScreenSafe = withErrorBoundary(AdminScreen, "Admin");
const OpenToolsScreenSafe = withErrorBoundary(OpenToolsScreen, "OpenTools");
const LegalScreenSafe = withErrorBoundary(LegalScreen, "Legal");
const UserPreferencesScreenSafe = withErrorBoundary(
  UserPreferencesScreen,
  "UserPreferences",
);

// Wrapper to adapt UpdateScreen (modal with visible/onClose) to navigation screen
function UpdateScreenWrapper() {
  const navigation = useNavigation<any>();
  return <UpdateScreen visible onClose={() => navigation.goBack()} />;
}
const UpdateScreenSafe = withErrorBoundary(UpdateScreenWrapper, "Update");

const Stack = createNativeStackNavigator<RootStackParamList>();

function MainTabs() {
  return (
    <MainTabPager
      screens={{
        Home: HomeScreenSafe,
        Control: ToolsScreenSafe,
        Menu: MenuScreenSafe,
      }}
    />
  );
}

export function RootNavigator() {
  return (
    <ErrorBoundary label="App">
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "#ffffff" },
        }}
      >
        <Stack.Screen name="Main" component={MainTabsSafe} />
        <Stack.Screen
          name="Account"
          component={AccountScreenSafe}
          options={{
            headerShown: true,
            title: "My Account",
            headerTintColor: "#1e3a8a",
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="Contact"
          component={ContactScreenSafe}
          options={{
            headerShown: true,
            title: "Contact",
            headerTintColor: "#1e3a8a",
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="About"
          component={AboutScreenSafe}
          options={{
            headerShown: true,
            title: "About",
            headerTintColor: "#1e3a8a",
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="Tools"
          component={ToolsScreenSafe}
          options={{
            headerShown: true,
            title: "Control Panel",
            headerTintColor: "#1e3a8a",
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="RemoteControl"
          component={RemoteControlScreenSafe}
          options={{
            headerShown: false,
            title: "Remote",
            headerTintColor: "#1e3a8a",
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="DeviceSetup"
          component={DeviceSetupScreenSafe}
          options={{
            headerShown: true,
            title: "Device setup",
            headerTintColor: "#1e3a8a",
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="DeviceConnection"
          component={DeviceConnectionScreenSafe}
          options={{
            headerShown: true,
            title: "Connect device",
            headerTintColor: "#1e3a8a",
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="UserPreferences"
          component={UserPreferencesScreenSafe}
          options={{
            headerShown: true,
            title: "User preferences",
            headerTintColor: "#1e3a8a",
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="Admin"
          component={AdminScreenSafe}
          options={{
            headerShown: true,
            title: "Admin",
            headerTintColor: "#1e3a8a",
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="Update"
          component={UpdateScreenSafe}
          options={{
            headerShown: true,
            title: "App Update",
            headerTintColor: "#1e3a8a",
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="OpenTools"
          component={OpenToolsScreenSafe}
          options={{
            headerShown: true,
            title: "Open Tools",
            headerTintColor: "#1e3a8a",
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="Legal"
          component={LegalScreenSafe}
          options={({ route }) => ({
            headerShown: true,
            title:
              route.params.doc === "privacy"
                ? "Privacy Policy"
                : "Terms of Service",
            headerTintColor: "#1e3a8a",
            headerBackTitle: "Back",
          })}
        />
      </Stack.Navigator>
      <FloatingRemoteButton />
    </ErrorBoundary>
  );
}
