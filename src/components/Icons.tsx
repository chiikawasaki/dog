import React from "react";
import { View, StyleSheet } from "react-native";
import { Ionicons, MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

interface IconProps {
  size?: number;
  color?: string;
}

// ホームアイコン
export const HomeIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <Ionicons name="home" size={size} color={color} />
);

// 散歩アイコン
export const WalkIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <MaterialCommunityIcons name="dog-side" size={size} color={color} />
);

// ごはんアイコン
export const MealIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <MaterialCommunityIcons name="food-drumstick" size={size} color={color} />
);

// 履歴/統計アイコン
export const ChartIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <Ionicons name="stats-chart" size={size} color={color} />
);

// 犬アイコン
export const DogIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <MaterialCommunityIcons name="dog" size={size} color={color} />
);

// 時計アイコン
export const ClockIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <Feather name="clock" size={size} color={color} />
);

// 位置アイコン
export const LocationIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <Ionicons name="location" size={size} color={color} />
);

// カメラアイコン
export const CameraIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <Feather name="camera" size={size} color={color} />
);

// 画像アイコン
export const ImageIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <Feather name="image" size={size} color={color} />
);

// 閉じるアイコン
export const CloseIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <Ionicons name="close" size={size} color={color} />
);

// プラスアイコン
export const PlusIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <Feather name="plus" size={size} color={color} />
);

// 再生アイコン
export const PlayIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <Ionicons name="play" size={size} color={color} />
);

// 一時停止アイコン
export const PauseIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <Ionicons name="pause" size={size} color={color} />
);

// 停止アイコン
export const StopIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <Ionicons name="stop" size={size} color={color} />
);

// 保存アイコン
export const SaveIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <Feather name="save" size={size} color={color} />
);

// 編集アイコン
export const EditIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <Feather name="edit-2" size={size} color={color} />
);

// カレンダーアイコン
export const CalendarIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <Feather name="calendar" size={size} color={color} />
);

// 朝アイコン
export const SunriseIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <Feather name="sunrise" size={size} color={color} />
);

// 昼アイコン
export const SunIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <Feather name="sun" size={size} color={color} />
);

// 夜アイコン
export const MoonIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <Feather name="moon" size={size} color={color} />
);

// おやつアイコン
export const CookieIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <MaterialCommunityIcons name="cookie" size={size} color={color} />
);

// 男の子アイコン
export const MaleIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <Ionicons name="male" size={size} color={color} />
);

// 女の子アイコン
export const FemaleIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <Ionicons name="female" size={size} color={color} />
);

// 体重アイコン
export const WeightIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <MaterialCommunityIcons name="scale-bathroom" size={size} color={color} />
);

// 食欲アイコン（良い）
export const HappyIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <MaterialCommunityIcons name="emoticon-happy" size={size} color={color} />
);

// 食欲アイコン（普通）
export const NeutralIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <MaterialCommunityIcons name="emoticon-neutral" size={size} color={color} />
);

// 食欲アイコン（悪い）
export const SadIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <MaterialCommunityIcons name="emoticon-sad" size={size} color={color} />
);

// 矢印（右）
export const ChevronRightIcon = ({
  size = 24,
  color = "#667eea",
}: IconProps) => <Feather name="chevron-right" size={size} color={color} />;

// 矢印（下）
export const ChevronDownIcon = ({
  size = 24,
  color = "#667eea",
}: IconProps) => <Feather name="chevron-down" size={size} color={color} />;

// 矢印（上）
export const ChevronUpIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <Feather name="chevron-up" size={size} color={color} />
);

// メモアイコン
export const NoteIcon = ({ size = 24, color = "#667eea" }: IconProps) => (
  <Feather name="file-text" size={size} color={color} />
);

// グラデーション付きアイコンラッパー
interface GradientIconProps {
  children: React.ReactNode;
  size?: number;
  colors?: [string, string];
}

export const GradientIconWrapper = ({
  children,
  size = 48,
  colors = ["#667eea", "#764ba2"],
}: GradientIconProps) => (
  <LinearGradient
    colors={colors}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
    style={[
      styles.gradientWrapper,
      { width: size, height: size, borderRadius: size / 2 },
    ]}
  >
    {children}
  </LinearGradient>
);

const styles = StyleSheet.create({
  gradientWrapper: {
    alignItems: "center",
    justifyContent: "center",
  },
});
