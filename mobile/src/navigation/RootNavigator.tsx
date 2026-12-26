// =====================================================================
// RootNavigator - GENUM Solutions REMOTE app navigation tree.
//
// Remote-only app: control + remote screens only.
//
//   RootStack
//     ├─ Main   (swipeable pager: Home / Control / Menu)
//     └─ RemoteControl, DeviceSetup, DeviceConnection, UserPreferences,
//        OpenTools, Contact, About, Legal, Account, Admin, Update
// =====================================================================
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { AdminScreen } from "../screens/AdminScreen";
import { AdminUserDetailScreen } from "../screens/AdminUserDetailScreen";
import { AccountScreen } from "../screens/AccountScreen";
import { MenuScreen } from "../screens/MenuScreen";
import { RemoteHomeScreen } from "../screens/RemoteHomeScreen";
import { MainTabPager } from "./MainTabPager";
import { ToolsScreen } from "../screens/ToolsScreen";
import { RemoteProjectsScreen } from "../screens/RemoteProjectsScreen";
import { LearningScreen } from "../screens/LearningScreen";
import { RemoteControlScreen } from "../screens/RemoteControlScreen";
import { DeviceSetupScreen } from "../screens/DeviceSetupScreen";
import { DeviceConnectionScreen } from "../screens/DeviceConnectionScreen";
import { UserPreferencesScreen } from "../screens/UserPreferencesScreen";
import { UserRobotProfileScreen } from "../screens/UserRobotProfileScreen";
import { UserDeviceDetailScreen } from "../screens/UserDeviceDetailScreen";
import { UpdateScreen } from "../screens/UpdateScreen";
import { LegalScreen } from "../screens/LegalScreen";
import { JournalScreen } from "../screens/JournalScreen";
import { AboutScreen } from "../screens/AboutScreen";
import { ProjectDetailScreen } from "../screens/ProjectDetailScreen";
import { FloatingRemoteButton } from "../components/FloatingRemoteButton";
import { withErrorBoundary } from "../components/withErrorBoundary";
import { ErrorBoundary } from "../components/ErrorBoundary";
import { useNavigation } from "@react-navigation/native";
import { useColorScheme } from "react-native";
import type { RootStackParamList } from "./types";
import { useAccentColor } from "../theme/accent";
import { chromeFor } from "../theme/chrome";
import { useApp } from "../context/AppContext";

// Each screen gets its own error boundary so a crash in one screen shows a
// friendly fallback instead of killing the whole app. Defined at module scope
// so component identity is stable across renders.
const MainTabsSafe = withErrorBoundary(MainTabs, "Main");
const HomeScreenSafe = withErrorBoundary(RemoteHomeScreen, "Home");
const MenuScreenSafe = withErrorBoundary(MenuScreen, "Menu");
const AccountScreenSafe = withErrorBoundary(AccountScreen, "Account");
const ToolsScreenSafe = withErrorBoundary(ToolsScreen, "Tools");
const RemoteProjectsScreenSafe = withErrorBoundary(
  RemoteProjectsScreen,
  "Projects",
);
const LearningScreenSafe = withErrorBoundary(LearningScreen, "Learning");
const AboutScreenSafe = withErrorBoundary(AboutScreen, "About");
const ProjectDetailScreenSafe = withErrorBoundary(
  ProjectDetailScreen,
  "ProjectDetail",
);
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
const AdminUserDetailScreenSafe = withErrorBoundary(
  AdminUserDetailScreen,
  "AdminUserDetail",
);
const LegalScreenSafe = withErrorBoundary(LegalScreen, "Legal");
const JournalScreenSafe = withErrorBoundary(JournalScreen, "Journal");
const UserPreferencesScreenSafe = withErrorBoundary(
  UserPreferencesScreen,
  "UserPreferences",
);
const UserRobotProfileScreenSafe = withErrorBoundary(
  UserRobotProfileScreen,
  "UserRobotProfile",
);
const UserDeviceDetailScreenSafe = withErrorBoundary(
  UserDeviceDetailScreen,
  "UserDeviceDetail",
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
        Projects: RemoteProjectsScreenSafe,
        Learning: LearningScreenSafe,
        Menu: MenuScreenSafe,
      }}
    />
  );
}

export function RootNavigator() {
  const accent = useAccentColor();
  // AUDIT-2026-12-09 (R-05): chrome follows the app theme. The stack content
  // background and every header bar used to stay white inside the dark
  // cockpit app, so "Control Panel" / "Admin" floated on a light slab above a
  // near-black screen. Both now come from theme/chrome.ts, which mirrors the
  // global.css tokens (cockpit surface #070e19, card #0e1929, ink #e9f0fa).
  const { themeMode } = useApp();
  const scheme = useColorScheme();
  const chrome = chromeFor(themeMode, scheme);
  return (
    <ErrorBoundary label="App">
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: chrome.surface },
          headerStyle: { backgroundColor: chrome.card },
          headerTitleStyle: { color: chrome.ink },
          headerTintColor: accent,
          headerBackTitle: "Back",
        }}
      >
        <Stack.Screen name="Main" component={MainTabsSafe} />
        <Stack.Screen
          name="Account"
          component={AccountScreenSafe}
          options={{
            headerShown: true,
            title: "My Account",
            headerTintColor: accent,
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="Tools"
          component={ToolsScreenSafe}
          options={{
            headerShown: true,
            title: "Control Panel",
            headerTintColor: accent,
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="RemoteControl"
          component={RemoteControlScreenSafe}
          options={{
            headerShown: false,
            title: "Remote",
            headerTintColor: accent,
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="DeviceSetup"
          component={DeviceSetupScreenSafe}
          options={{
            headerShown: true,
            title: "Device setup",
            headerTintColor: accent,
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="DeviceConnection"
          component={DeviceConnectionScreenSafe}
          options={{
            headerShown: true,
            title: "Connect device",
            headerTintColor: accent,
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="UserPreferences"
          component={UserPreferencesScreenSafe}
          options={{
            headerShown: true,
            title: "User preferences",
            headerTintColor: accent,
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="UserRobotProfile"
          component={UserRobotProfileScreenSafe}
          options={{
            headerShown: true,
            title: "Robot profile",
            headerTintColor: accent,
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="UserDeviceDetail"
          component={UserDeviceDetailScreenSafe}
          options={{
            headerShown: true,
            title: "Car details",
            headerTintColor: accent,
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="AdminUserDetail"
          component={AdminUserDetailScreenSafe}
          options={{
            headerShown: true,
            title: "User detail",
            headerTintColor: accent,
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="Admin"
          component={AdminScreenSafe}
          options={{
            headerShown: true,
            title: "Admin",
            headerTintColor: accent,
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="Update"
          component={UpdateScreenSafe}
          options={{
            headerShown: true,
            title: "App Update",
            headerTintColor: accent,
            headerBackTitle: "Back",
          }}
        />
        <Stack.Screen
          name="ProjectDetail"
          component={ProjectDetailScreenSafe}
          options={{
            headerShown: true,
            title: "Project",
            headerTintColor: accent,
            headerBackTitle: "Projects",
          }}
        />
        <Stack.Screen
          name="About"
          component={AboutScreenSafe}
          options={{ headerShown: true, title: "About", headerTintColor: accent, headerBackTitle: "Back" }}
        />
        <Stack.Screen
          name="Journal"
          component={JournalScreenSafe}
          options={{
            headerShown: true,
            title: "Journal",
            headerTintColor: accent,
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
            headerTintColor: accent,
            headerBackTitle: "Back",
          })}
        />
      </Stack.Navigator>
      <FloatingRemoteButton />
    </ErrorBoundary>
  );
}
