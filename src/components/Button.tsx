import React from "react";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  ActivityIndicator,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { theme } from "../utils/theme";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "accent" | "outline";
  size?: "small" | "medium" | "large";
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = "primary",
  size = "medium",
  disabled = false,
  loading = false,
  icon,
  style,
}) => {
  const getColors = () => {
    if (disabled) return ["#E0E0E0", "#D0D0D0"];
    switch (variant) {
      case "primary":
        return [theme.colors.primaryLight, theme.colors.primary];
      case "secondary":
        return [theme.colors.primaryLight, theme.colors.primaryDark];
      case "accent":
        return [theme.colors.primaryLight, theme.colors.primary];
      default:
        return ["#FFFFFF", "#F5F5F5"];
    }
  };

  const sizeStyles = {
    small: {
      paddingVertical: 10,
      paddingHorizontal: 20,
      borderRadius: theme.borderRadius.md,
    },
    medium: {
      paddingVertical: 16,
      paddingHorizontal: 32,
      borderRadius: theme.borderRadius.lg,
    },
    large: {
      paddingVertical: 20,
      paddingHorizontal: 40,
      borderRadius: theme.borderRadius.xl,
    },
  };

  const textSizes = {
    small: 14,
    medium: 17,
    large: 20,
  };

  const colors = getColors();

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[styles.buttonWrapper, style]}
      activeOpacity={0.9}
    >
      <View
        style={[
          styles.gradient,
          sizeStyles[size],
          { backgroundColor: colors[1] },
          styles.content,
        ]}
      >
        {loading ? (
          <ActivityIndicator
            color={variant === "outline" ? theme.colors.primary : "#FFF"}
          />
        ) : (
          <>
            {icon && <View style={styles.iconContainer}>{icon}</View>}
            <Text
              style={[
                styles.text,
                {
                  fontSize: textSizes[size],
                  color: variant === "outline" ? theme.colors.text : "#FFF",
                },
                variant === "outline" && { color: theme.colors.primary },
              ]}
            >
              {title}
            </Text>
          </>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  buttonWrapper: {
    overflow: "visible",
  },
  puffyShadow: {
    ...theme.shadows.puffy,
    backgroundColor: "transparent",
  },
  gradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  iconContainer: {
    marginRight: 8,
  },
  text: {
    fontWeight: "800",
    textShadowColor: "rgba(0, 0, 0, 0.1)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});
