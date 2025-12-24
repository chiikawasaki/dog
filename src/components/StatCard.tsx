import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { theme } from "../utils/theme";

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  color?: "primary" | "secondary" | "accent" | "yellow" | "lavender";
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  color = "primary",
}) => {
  const getGradientColors = () => {
    switch (color) {
      case "primary":
        return [theme.colors.primaryLight, theme.colors.primary];
      case "secondary":
        return [theme.colors.primaryLight, theme.colors.primaryDark];
      case "accent":
        return [theme.colors.primaryLight, theme.colors.primary];
      case "yellow":
        return [theme.colors.primaryLight, theme.colors.primaryDark];
      case "lavender":
        return [theme.colors.primaryLight, theme.colors.primaryDark];
      default:
        return [theme.colors.primaryLight, theme.colors.primary];
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.iconContainer, { backgroundColor: getGradientColors()[0] }]}>
        {icon}
      </View>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    ...theme.shadows.md,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.5)",
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: theme.spacing.sm,
    ...theme.shadows.puffy,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  iconInnerHighlight: {
    ...StyleSheet.absoluteFillObject,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: "rgba(255, 255, 255, 0.4)",
    borderRadius: 32,
  },
  value: {
    ...theme.typography.h3,
    fontSize: 22,
    color: theme.colors.text,
    marginBottom: 2,
    fontWeight: "800",
  },
  title: {
    ...theme.typography.caption,
    color: theme.colors.textLight,
    fontWeight: "700",
  },
});
