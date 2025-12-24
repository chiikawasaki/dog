import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { theme } from "../utils/theme";

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  message: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  message,
  action,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>{icon}</View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {action && <View style={styles.actionContainer}>{action}</View>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: theme.spacing.xl,
    backgroundColor: "transparent",
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: theme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: theme.spacing.lg,
    ...theme.shadows.md,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.5)",
    position: "relative",
  },
  puffyHighlight: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 60,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderColor: "rgba(255, 255, 255, 0.8)",
  },
  title: {
    ...theme.typography.h2,
    fontSize: 22,
    fontWeight: "900",
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
    textAlign: "center",
  },
  message: {
    ...theme.typography.body,
    fontSize: 15,
    fontWeight: "700",
    color: theme.colors.textLight,
    textAlign: "center",
    lineHeight: 22,
  },
  actionContainer: {
    marginTop: theme.spacing.xl,
    width: "100%",
  },
});
