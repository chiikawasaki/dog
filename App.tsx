import React from "react";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { View, StyleSheet, ActivityIndicator, Platform } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

import { AuthProvider, useAuth } from "./src/context/AuthContext";
import {
  HomeScreen,
  WalkScreen,
  MealScreen,
  HistoryScreen,
  DogProfileScreen,
} from "./src/screens";

import { theme } from "./src/utils/theme";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

type IconName = "home" | "walk" | "meal" | "chart";

// カスタムタブバーアイコン
const TabIcon = ({ name, focused }: { name: IconName; focused: boolean }) => {
  const getIcon = () => {
    const color = focused ? "#fff" : theme.colors.textLight;
    const size = 24;

    switch (name) {
      case "home":
        return (
          <Ionicons
            name={focused ? "home" : "home-outline"}
            size={size}
            color={color}
          />
        );
      case "walk":
        return (
          <MaterialCommunityIcons
            name={focused ? "dog-side" : "dog-side"}
            size={size}
            color={color}
          />
        );
      case "meal":
        return (
          <MaterialCommunityIcons
            name={focused ? "food-drumstick" : "food-drumstick-outline"}
            size={size}
            color={color}
          />
        );
      case "chart":
        return (
          <Ionicons
            name={focused ? "stats-chart" : "stats-chart-outline"}
            size={size}
            color={color}
          />
        );
    }
  };

  return (
    <View style={styles.tabIconWrapper}>
      {focused ? (
        <View
          style={[
            styles.tabIconGradient,
            { backgroundColor: theme.colors.primary },
          ]}
        >
          {getIcon()}
        </View>
      ) : (
        <View style={styles.tabIconInactive}>{getIcon()}</View>
      )}
    </View>
  );
};

// ローディング画面
const LoadingScreen = () => (
  <View style={styles.loadingContainer}>
    <LinearGradient
      colors={["#667eea", "#764ba2", "#f093fb"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.loadingGradient}
    >
      <View style={styles.loadingIconContainer}>
        <MaterialCommunityIcons name="dog" size={64} color="#fff" />
      </View>
      <View style={styles.loadingTextContainer}>
        <MaterialCommunityIcons
          name="paw"
          size={20}
          color="rgba(255,255,255,0.9)"
        />
        <View style={{ width: 8 }} />
        <Ionicons name="text" size={0} color="transparent" />
      </View>
      <View style={styles.loadingIndicator}>
        <ActivityIndicator size="small" color="rgba(255,255,255,0.8)" />
      </View>
    </LinearGradient>
  </View>
);

// タブナビゲーター
const TabNavigator = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarShowLabel: false,
      tabBarStyle: styles.tabBar,
      tabBarItemStyle: styles.tabBarItem,
    }}
  >
    <Tab.Screen
      name="Home"
      component={HomeScreen}
      options={{
        tabBarIcon: ({ focused }) => <TabIcon name="home" focused={focused} />,
      }}
    />
    <Tab.Screen
      name="Walk"
      component={WalkScreen}
      options={{
        tabBarIcon: ({ focused }) => <TabIcon name="walk" focused={focused} />,
      }}
    />
    <Tab.Screen
      name="Meal"
      component={MealScreen}
      options={{
        tabBarIcon: ({ focused }) => <TabIcon name="meal" focused={focused} />,
      }}
    />
    <Tab.Screen
      name="History"
      component={HistoryScreen}
      options={{
        tabBarIcon: ({ focused }) => <TabIcon name="chart" focused={focused} />,
      }}
    />
  </Tab.Navigator>
);

// メインアプリ
const MainApp = () => {
  const { isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Main" component={TabNavigator} />
        <Stack.Screen
          name="DogProfile"
          component={DogProfileScreen}
          options={{
            presentation: "modal",
            animation: "slide_from_bottom",
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
  },
  loadingGradient: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  loadingTextContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  loadingIndicator: {
    marginTop: 40,
  },
  tabBar: {
    backgroundColor: theme.colors.background,
    borderTopWidth: 0,
    height: Platform.OS === "ios" ? 94 : 76,
    paddingTop: 12,
    paddingBottom: Platform.OS === "ios" ? 32 : 14,
    paddingHorizontal: 24,
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    ...theme.shadows.lg,
    shadowColor: theme.colors.primary,
    shadowOpacity: 0.1,
  },
  tabBarItem: {
    paddingVertical: 0,
  },
  tabIconWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
  tabIconGradient: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: "center",
    justifyContent: "center",
    ...theme.shadows.puffy,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.4)",
  },
  tabIconInactive: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },
  puffyHighlightSmall: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 27,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: "rgba(255, 255, 255, 0.4)",
  },
});
