import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { theme } from "../utils/theme";

// Web用のダミーマップコンポーネント
export const MapView: React.FC<any> = ({ children, style }) => (
  <View style={[styles.webPlaceholder, style]}>
    <Text style={styles.placeholderEmoji}>🗺️</Text>
    <Text style={styles.placeholderText}>
      地図はモバイルアプリでのみ表示されます
    </Text>
    <Text style={styles.placeholderSubtext}>
      iOSまたはAndroidでアプリを開いてください
    </Text>
  </View>
);

export const Marker: React.FC<any> = () => null;
export const Polyline: React.FC<any> = () => null;
export const PROVIDER_DEFAULT = undefined;

const styles = StyleSheet.create({
  webPlaceholder: {
    flex: 1,
    backgroundColor: theme.colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
  },
  placeholderEmoji: {
    fontSize: 64,
    marginBottom: theme.spacing.md,
  },
  placeholderText: {
    ...theme.typography.body,
    color: theme.colors.text,
    fontWeight: "600",
    textAlign: "center",
  },
  placeholderSubtext: {
    ...theme.typography.caption,
    color: theme.colors.textLight,
    textAlign: "center",
    marginTop: theme.spacing.sm,
  },
});
