import React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";
import { theme } from "../utils/theme";

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: "default" | "elevated" | "outlined" | "puffy";
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  variant = "default",
}) => {
  return (
    <View
      style={[
        styles.card,
        variant === "elevated" && styles.elevated,
        variant === "outlined" && styles.outlined,
        variant === "puffy" && styles.puffy,
        style,
      ]}
    >
      <View style={styles.content}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    ...theme.shadows.md,
    overflow: "visible",
  },
  content: {
    zIndex: 1,
  },
  elevated: {
    ...theme.shadows.lg,
  },
  outlined: {
    shadowOpacity: 0,
    elevation: 0,
    borderWidth: 2,
    borderColor: theme.colors.border,
  },
  puffy: {
    ...theme.shadows.puffy,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.5)",
  },
});
