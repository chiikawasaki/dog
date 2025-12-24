import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { Button, Card } from "../components";
import { theme } from "../utils/theme";
import { addMealRecord } from "../utils/database";
import { AppetiteRating } from "../types";

type MealType = "breakfast" | "lunch" | "dinner" | "snack";

const mealTypes: {
  type: MealType;
  label: string;
  icon: React.ReactNode;
  iconActive: React.ReactNode;
  activeColor: [string, string];
}[] = [
  {
    type: "breakfast",
    label: "あさごはん",
    icon: <Feather name="sunrise" size={32} color={theme.colors.primary} />,
    iconActive: <Feather name="sunrise" size={32} color="#fff" />,
    activeColor: [theme.colors.primaryLight, theme.colors.primary],
  },
  {
    type: "lunch",
    label: "ひるごはん",
    icon: <Feather name="sun" size={32} color={theme.colors.primary} />,
    iconActive: <Feather name="sun" size={32} color="#fff" />,
    activeColor: [theme.colors.primaryLight, theme.colors.primary],
  },
  {
    type: "dinner",
    label: "よるごはん",
    icon: <Feather name="moon" size={32} color={theme.colors.primary} />,
    iconActive: <Feather name="moon" size={32} color="#fff" />,
    activeColor: [theme.colors.primaryLight, theme.colors.primary],
  },
  {
    type: "snack",
    label: "おやつ",
    icon: (
      <MaterialCommunityIcons
        name="cookie"
        size={32}
        color={theme.colors.primary}
      />
    ),
    iconActive: <MaterialCommunityIcons name="cookie" size={32} color="#fff" />,
    activeColor: [theme.colors.primaryLight, theme.colors.primary],
  },
];

const appetiteOptions: {
  rating: AppetiteRating;
  label: string;
  icon: React.ReactNode;
  iconActive: React.ReactNode;
  color: [string, string];
}[] = [
  {
    rating: 1,
    label: "あまり\n食べなかった",
    icon: (
      <MaterialCommunityIcons
        name="emoticon-sad-outline"
        size={36}
        color={theme.colors.textLight}
      />
    ),
    iconActive: (
      <MaterialCommunityIcons
        name="emoticon-sad-outline"
        size={36}
        color="#fff"
      />
    ),
    color: ["#F0F0F0", "#D0D0D0"],
  },
  {
    rating: 2,
    label: "まあまあ\n食べた",
    icon: (
      <MaterialCommunityIcons
        name="emoticon-neutral-outline"
        size={36}
        color={theme.colors.primary}
      />
    ),
    iconActive: (
      <MaterialCommunityIcons
        name="emoticon-neutral-outline"
        size={36}
        color="#fff"
      />
    ),
    color: [theme.colors.primaryLight, theme.colors.primary],
  },
  {
    rating: 3,
    label: "全部\n食べた！",
    icon: (
      <MaterialCommunityIcons
        name="emoticon-happy-outline"
        size={36}
        color={theme.colors.primaryDark}
      />
    ),
    iconActive: (
      <MaterialCommunityIcons
        name="emoticon-happy-outline"
        size={36}
        color="#fff"
      />
    ),
    color: [theme.colors.primaryLight, theme.colors.primaryDark],
  },
];

const presetAmounts = [50, 100, 150, 200, 250, 300];

export const MealScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const [selectedType, setSelectedType] = useState<MealType>("breakfast");
  const [appetiteRating, setAppetiteRating] = useState<AppetiteRating>(2);
  const [amount, setAmount] = useState("");
  const [memo, setMemo] = useState("");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 写真を撮影
  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "カメラの許可が必要です",
        "設定からカメラの使用を許可してください。"
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  // ライブラリから選択
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "写真ライブラリの許可が必要です",
        "設定から写真ライブラリへのアクセスを許可してください。"
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  // 写真を削除
  const removePhoto = () => {
    setPhotoUri(null);
  };

  // 記録を保存
  const saveMeal = async () => {
    setIsSubmitting(true);

    try {
      const now = new Date();
      const amountNum = amount ? parseInt(amount, 10) : undefined;

      await addMealRecord({
        date: now.toISOString(),
        time: now.toISOString(),
        type: selectedType,
        amount: amountNum,
        appetiteRating,
        memo: memo.trim() || undefined,
        photoUri: photoUri || undefined,
      });

      // リセット
      setAmount("");
      setMemo("");
      setPhotoUri(null);
      setAppetiteRating(2);

      const appetiteLabel =
        appetiteOptions.find((o) => o.rating === appetiteRating)?.label || "";
      Alert.alert("保存しました！", `${appetiteLabel}で記録しました`);
    } catch (error) {
      Alert.alert("エラー", "保存に失敗しました。もう一度お試しください。");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={[styles.innerContainer, { paddingTop: insets.top }]}>
          {/* ヘッダー */}
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <View style={styles.headerTitleArea}>
                <View style={styles.titleRow}>
                  <View style={styles.iconCircle}>
                    <MaterialCommunityIcons
                      name="food-drumstick"
                      size={24}
                      color={theme.colors.primaryDark}
                    />
                  </View>
                  <Text style={styles.title}>ごはんを記録</Text>
                </View>
                <Text style={styles.subtitle}>
                  今日のごはんを記録しましょう
                </Text>
              </View>
            </View>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            {/* ごはんの種類 */}
            <Text style={styles.sectionTitle}>ごはんの種類</Text>
            <View style={styles.mealTypes}>
              {mealTypes.map((item) => (
                <TouchableOpacity
                  key={item.type}
                  style={styles.mealTypeButtonWrapper}
                  onPress={() => setSelectedType(item.type)}
                  activeOpacity={0.9}
                >
                  <View
                    style={[
                      styles.mealTypeButton,
                      selectedType === item.type
                        ? styles.mealTypeButtonActive
                        : styles.mealTypeButtonInactive,
                    ]}
                  >
                    {selectedType === item.type ? (
                      <View style={styles.mealTypeGradient}>
                        <View
                          style={[
                            styles.puffyHighlight,
                            { backgroundColor: theme.colors.primary },
                          ]}
                        />
                        {item.iconActive}
                        <Text style={styles.mealTypeLabelActive}>
                          {item.label}
                        </Text>
                      </View>
                    ) : (
                      <View style={styles.mealTypeInner}>
                        {item.icon}
                        <Text style={styles.mealTypeLabel}>{item.label}</Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            {/* 食欲評価 */}
            <Text style={styles.sectionTitle}>
              今日の食欲は？ <Text style={styles.required}>*必須</Text>
            </Text>
            <View style={styles.appetiteContainer}>
              {appetiteOptions.map((option) => (
                <TouchableOpacity
                  key={option.rating}
                  style={styles.appetiteButtonWrapper}
                  onPress={() => setAppetiteRating(option.rating)}
                  activeOpacity={0.9}
                >
                  <View
                    style={[
                      styles.appetiteButton,
                      appetiteRating === option.rating
                        ? styles.appetiteButtonActive
                        : styles.appetiteButtonInactive,
                    ]}
                  >
                    {appetiteRating === option.rating ? (
                      <View style={styles.appetiteGradient}>
                        <View
                          style={[
                            styles.puffyHighlight,
                            { backgroundColor: theme.colors.primary },
                          ]}
                        />
                        {option.iconActive}
                        <Text style={styles.appetiteLabelActive}>
                          {option.label}
                        </Text>
                      </View>
                    ) : (
                      <View style={styles.appetiteInner}>
                        {option.icon}
                        <Text style={styles.appetiteLabel}>{option.label}</Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>

            {/* ごはんの量 */}
            <Text style={styles.sectionTitle}>
              ごはんの量（g） <Text style={styles.optional}>任意</Text>
            </Text>
            <Card variant="puffy" style={styles.amountCard}>
              <TextInput
                style={styles.amountInput}
                placeholder="--"
                placeholderTextColor={theme.colors.textLight}
                value={amount}
                onChangeText={setAmount}
                keyboardType="numeric"
                maxLength={4}
              />
              <Text style={styles.amountUnit}>グラム</Text>
            </Card>

            <View style={styles.presetAmounts}>
              {presetAmounts.map((preset) => (
                <TouchableOpacity
                  key={preset}
                  style={[
                    styles.presetButton,
                    amount === String(preset)
                      ? styles.presetButtonActive
                      : styles.presetButtonInactive,
                  ]}
                  onPress={() => setAmount(String(preset))}
                >
                  <Text
                    style={[
                      styles.presetText,
                      amount === String(preset) && styles.presetTextActive,
                    ]}
                  >
                    {preset}g
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* 写真 */}
            <Text style={styles.sectionTitle}>写真（任意）</Text>
            {photoUri ? (
              <View style={styles.photoContainer}>
                <View style={styles.puffyHighlight} />
                <Image source={{ uri: photoUri }} style={styles.photo} />
                <TouchableOpacity
                  style={styles.removePhotoButton}
                  onPress={removePhoto}
                >
                  <Ionicons name="close" size={20} color="#fff" />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.photoButtons}>
                <TouchableOpacity
                  style={styles.photoButton}
                  onPress={takePhoto}
                  activeOpacity={0.8}
                >
                  <View style={styles.puffyHighlight} />
                  <Feather
                    name="camera"
                    size={40}
                    color={theme.colors.textLight}
                  />
                  <Text style={styles.photoButtonText}>撮影する</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.photoButton}
                  onPress={pickImage}
                  activeOpacity={0.8}
                >
                  <View style={styles.puffyHighlight} />
                  <Feather
                    name="image"
                    size={40}
                    color={theme.colors.textLight}
                  />
                  <Text style={styles.photoButtonText}>選択する</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* メモ */}
            <Text style={styles.sectionTitle}>メモ（任意）</Text>
            <TextInput
              style={styles.memoInput}
              placeholder="今日のごはんについてメモ..."
              placeholderTextColor={theme.colors.textLight}
              value={memo}
              onChangeText={setMemo}
              multiline
              numberOfLines={3}
              returnKeyType="done"
              blurOnSubmit={true}
              onSubmitEditing={Keyboard.dismiss}
            />

            {/* 保存ボタン */}
            <View style={styles.submitContainer}>
              <Button
                title="記録を保存する"
                onPress={saveMeal}
                disabled={isSubmitting}
                loading={isSubmitting}
                variant="primary"
                size="large"
                icon={
                  <MaterialCommunityIcons
                    name="content-save"
                    size={22}
                    color="#fff"
                  />
                }
              />
            </View>

            <View style={{ height: 120 }} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  innerContainer: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  headerTitleArea: {
    flex: 1,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    ...theme.shadows.sm,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
    ...theme.shadows.md,
  },
  title: {
    ...theme.typography.h2,
    fontSize: 28,
    fontWeight: "900",
    color: theme.colors.text,
  },
  subtitle: {
    ...theme.typography.caption,
    fontSize: 14,
    color: theme.colors.textLight,
    marginTop: 4,
    fontWeight: "700",
  },
  scrollContent: {
    paddingHorizontal: 24,
  },
  sectionTitle: {
    ...theme.typography.h3,
    fontSize: 18,
    color: theme.colors.text,
    marginTop: 24,
    marginBottom: 12,
    fontWeight: "800",
  },
  mealTypes: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  mealTypeButtonWrapper: {
    width: "47%",
  },
  mealTypeButton: {
    borderRadius: 24,
    overflow: "hidden",
    height: 100,
  },
  mealTypeButtonInactive: {
    backgroundColor: theme.colors.surface,
    ...theme.shadows.md,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.5)",
  },
  mealTypeButtonActive: {
    ...theme.shadows.puffy,
  },
  mealTypeGradient: {
    flex: 1,
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  mealTypeInner: {
    flex: 1,
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  mealTypeLabel: {
    fontSize: 14,
    color: theme.colors.text,
    fontWeight: "700",
    marginTop: 6,
  },
  mealTypeLabelActive: {
    fontSize: 14,
    color: "#FFF",
    fontWeight: "900",
    marginTop: 6,
  },
  required: {
    fontSize: 12,
    color: theme.colors.primary,
    fontWeight: "800",
  },
  optional: {
    fontSize: 12,
    color: theme.colors.textLight,
    fontWeight: "700",
  },
  appetiteContainer: {
    flexDirection: "row",
    gap: 12,
  },
  appetiteButtonWrapper: {
    flex: 1,
  },
  appetiteButton: {
    borderRadius: 24,
    overflow: "hidden",
    height: 110,
  },
  appetiteButtonInactive: {
    backgroundColor: theme.colors.surface,
    ...theme.shadows.md,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.5)",
  },
  appetiteButtonActive: {
    ...theme.shadows.puffy,
  },
  appetiteGradient: {
    flex: 1,
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  appetiteInner: {
    flex: 1,
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  appetiteLabel: {
    fontSize: 12,
    color: theme.colors.text,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 6,
  },
  appetiteLabelActive: {
    fontSize: 12,
    color: "#FFF",
    fontWeight: "900",
    textAlign: "center",
    marginTop: 6,
  },
  amountCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  amountInput: {
    fontSize: 48,
    fontWeight: "900",
    color: theme.colors.text,
    textAlign: "center",
    minWidth: 120,
  },
  amountUnit: {
    fontSize: 18,
    fontWeight: "800",
    color: theme.colors.textLight,
    marginLeft: 10,
  },
  presetAmounts: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 16,
  },
  presetButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    ...theme.shadows.sm,
  },
  presetButtonInactive: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.05)",
  },
  presetButtonActive: {
    backgroundColor: theme.colors.primaryLight,
    borderColor: theme.colors.primary,
    borderWidth: 1,
  },
  presetText: {
    fontSize: 14,
    color: theme.colors.textLight,
    fontWeight: "700",
  },
  presetTextActive: {
    color: theme.colors.primary,
  },
  photoButtons: {
    flexDirection: "row",
    gap: 16,
  },
  photoButton: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderStyle: "dashed",
    ...theme.shadows.md,
  },
  photoButtonText: {
    fontSize: 14,
    color: theme.colors.textLight,
    fontWeight: "700",
    marginTop: 10,
  },
  photoContainer: {
    borderRadius: 24,
    overflow: "hidden",
    ...theme.shadows.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.5)",
  },
  photo: {
    width: "100%",
    height: 240,
  },
  removePhotoButton: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
    ...theme.shadows.md,
  },
  memoInput: {
    backgroundColor: theme.colors.surface,
    borderRadius: 24,
    padding: 20,
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.text,
    minHeight: 120,
    textAlignVertical: "top",
    ...theme.shadows.md,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.5)",
  },
  submitContainer: {
    marginTop: 40,
    marginBottom: 40,
  },
  puffyHighlight: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 24,
  },
});
