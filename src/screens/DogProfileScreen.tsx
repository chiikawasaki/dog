import React, { useState, useEffect } from "react";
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
import { useNavigation } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { Button, Card } from "../components";
import { theme } from "../utils/theme";
import { getDogProfile, saveDogProfile } from "../utils/database";
import { DogProfile } from "../types";

const breeds = [
  "柴犬",
  "トイプードル",
  "チワワ",
  "ダックスフンド",
  "ポメラニアン",
  "フレンチブルドッグ",
  "ゴールデンレトリバー",
  "ラブラドール",
  "コーギー",
  "ビーグル",
  "マルチーズ",
  "ヨークシャーテリア",
  "シーズー",
  "パグ",
  "ミニチュアシュナウザー",
  "ボストンテリア",
  "キャバリア",
  "その他",
];

export const DogProfileScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const [profile, setProfile] = useState<Partial<DogProfile>>({
    name: "",
    breed: "",
    gender: undefined,
    weight: undefined,
    birthDate: "",
    notes: "",
    photoUri: undefined,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showBreedPicker, setShowBreedPicker] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const existingProfile = await getDogProfile();
      if (existingProfile) {
        setProfile(existingProfile);
      }
    } catch (error) {
      console.error("Error loading profile:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("写真ライブラリの許可が必要です");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setProfile({ ...profile, photoUri: result.assets[0].uri });
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("カメラの許可が必要です");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setProfile({ ...profile, photoUri: result.assets[0].uri });
    }
  };

  const handleSave = async () => {
    if (!profile.name?.trim()) {
      Alert.alert("入力エラー", "わんちゃんの名前を入力してください");
      return;
    }

    setIsSaving(true);
    try {
      await saveDogProfile(profile as DogProfile);
      Alert.alert("保存しました！", `${profile.name}の情報を保存しました`);
    } catch (error) {
      Alert.alert("エラー", "保存に失敗しました");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <Text style={styles.loadingText}>読み込み中...</Text>
      </View>
    );
  }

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
                      name="dog"
                      size={24}
                      color={theme.colors.primary}
                    />
                  </View>
                  <Text style={styles.title}>わんちゃん情報</Text>
                </View>
                <Text style={styles.subtitle}>
                  大切なわんちゃんの情報を登録しましょう
                </Text>
              </View>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => navigation.goBack()}
              >
                <Ionicons name="close" size={24} color={theme.colors.text} />
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* プロフィール写真 */}
            <View style={styles.photoSection}>
              <TouchableOpacity
                style={styles.photoWrapper}
                onPress={() => {
                  Alert.alert("写真を選択", "", [
                    { text: "カメラで撮影", onPress: takePhoto },
                    { text: "ライブラリから選択", onPress: pickImage },
                    { text: "キャンセル", style: "cancel" },
                  ]);
                }}
                activeOpacity={0.9}
              >
                <View style={styles.puffyBorder} />
                <View style={styles.photoContainer}>
                  {profile.photoUri ? (
                    <Image
                      source={{ uri: profile.photoUri }}
                      style={styles.photo}
                    />
                  ) : (
                    <LinearGradient
                      colors={[theme.colors.primaryLight, theme.colors.primary]}
                      style={styles.photoPlaceholder}
                    >
                      <MaterialCommunityIcons
                        name="dog"
                        size={64}
                        color="#fff"
                      />
                      <Text style={styles.photoPlaceholderText}>
                        タップして追加
                      </Text>
                    </LinearGradient>
                  )}
                </View>
                <View style={styles.cameraOverlay}>
                  <Feather name="camera" size={20} color="#fff" />
                </View>
              </TouchableOpacity>
            </View>

            {/* 名前 */}
            <Text style={styles.sectionTitle}>
              名前 <Text style={styles.required}>*必須</Text>
            </Text>
            <Card variant="puffy" style={styles.inputCard}>
              <TextInput
                style={styles.textInput}
                placeholder="わんちゃんの名前"
                placeholderTextColor={theme.colors.textLight}
                value={profile.name}
                onChangeText={(text) => setProfile({ ...profile, name: text })}
                maxLength={20}
              />
            </Card>

            {/* 性別 */}
            <Text style={styles.sectionTitle}>性別</Text>
            <View style={styles.genderRow}>
              <TouchableOpacity
                style={styles.genderButtonWrapper}
                onPress={() => setProfile({ ...profile, gender: "male" })}
                activeOpacity={0.9}
              >
                <View
                  style={[
                    styles.genderButton,
                    profile.gender === "male"
                      ? styles.genderButtonActiveMale
                      : styles.genderButtonInactive,
                  ]}
                >
                  {profile.gender === "male" && (
                    <View style={styles.puffyHighlight} />
                  )}
                  <Ionicons
                    name="male"
                    size={32}
                    color={profile.gender === "male" ? "#fff" : "#74b9ff"}
                  />
                  <Text
                    style={[
                      styles.genderLabel,
                      profile.gender === "male" && styles.genderLabelActive,
                    ]}
                  >
                    くん
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.genderButtonWrapper}
                onPress={() => setProfile({ ...profile, gender: "female" })}
                activeOpacity={0.9}
              >
                <View
                  style={[
                    styles.genderButton,
                    profile.gender === "female"
                      ? styles.genderButtonActiveFemale
                      : styles.genderButtonInactive,
                  ]}
                >
                  {profile.gender === "female" && (
                    <View style={styles.puffyHighlight} />
                  )}
                  <Ionicons
                    name="female"
                    size={32}
                    color={profile.gender === "female" ? "#fff" : "#fd79a8"}
                  />
                  <Text
                    style={[
                      styles.genderLabel,
                      profile.gender === "female" && styles.genderLabelActive,
                    ]}
                  >
                    ちゃん
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* 犬種 */}
            <Text style={styles.sectionTitle}>犬種</Text>
            <TouchableOpacity
              onPress={() => setShowBreedPicker(!showBreedPicker)}
            >
              <Card style={styles.inputCard}>
                <Text
                  style={profile.breed ? styles.textInput : styles.placeholder}
                >
                  {profile.breed || "犬種を選択"}
                </Text>
                <Feather
                  name={showBreedPicker ? "chevron-up" : "chevron-down"}
                  size={16}
                  color={theme.colors.textLight}
                />
              </Card>
            </TouchableOpacity>

            {showBreedPicker && (
              <Card style={styles.breedPicker}>
                <ScrollView style={styles.breedScroll} nestedScrollEnabled>
                  {breeds.map((breed) => (
                    <TouchableOpacity
                      key={breed}
                      style={[
                        styles.breedOption,
                        profile.breed === breed && styles.breedOptionActive,
                      ]}
                      onPress={() => {
                        setProfile({ ...profile, breed });
                        setShowBreedPicker(false);
                      }}
                    >
                      <Text
                        style={[
                          styles.breedOptionText,
                          profile.breed === breed &&
                            styles.breedOptionTextActive,
                        ]}
                      >
                        {breed}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </Card>
            )}

            {/* 体重 */}
            <Text style={styles.sectionTitle}>体重（kg）</Text>
            <Card style={styles.inputCard}>
              <MaterialCommunityIcons
                name="scale-bathroom"
                size={20}
                color={theme.colors.textLight}
              />
              <TextInput
                style={[styles.textInput, { marginLeft: 8 }]}
                placeholder="例: 5.5"
                placeholderTextColor={theme.colors.textLight}
                value={profile.weight?.toString() || ""}
                onChangeText={(text) => {
                  const weight = parseFloat(text) || undefined;
                  setProfile({ ...profile, weight });
                }}
                keyboardType="decimal-pad"
                maxLength={5}
              />
              <Text style={styles.unit}>kg</Text>
            </Card>

            {/* 生年月日 */}
            <Text style={styles.sectionTitle}>生年月日</Text>
            <Card style={styles.inputCard}>
              <Feather
                name="calendar"
                size={20}
                color={theme.colors.textLight}
              />
              <TextInput
                style={[styles.textInput, { marginLeft: 8 }]}
                placeholder="例: 2020-05-15"
                placeholderTextColor={theme.colors.textLight}
                value={profile.birthDate || ""}
                onChangeText={(text) =>
                  setProfile({ ...profile, birthDate: text })
                }
                maxLength={10}
              />
            </Card>

            {/* メモ */}
            <Text style={styles.sectionTitle}>メモ</Text>
            <TextInput
              style={styles.memoInput}
              placeholder="アレルギーや特記事項など..."
              placeholderTextColor={theme.colors.textLight}
              value={profile.notes || ""}
              onChangeText={(text) => setProfile({ ...profile, notes: text })}
              multiline
              numberOfLines={3}
              returnKeyType="done"
              blurOnSubmit={true}
              onSubmitEditing={Keyboard.dismiss}
            />

            {/* 保存ボタン */}
            <View style={styles.submitContainer}>
              <Button
                title="保存する"
                onPress={handleSave}
                disabled={isSaving || !profile.name?.trim()}
                loading={isSaving}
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
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    ...theme.typography.body,
    color: theme.colors.textLight,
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
  photoSection: {
    alignItems: "center",
    marginVertical: 32,
  },
  photoWrapper: {
    width: 160,
    height: 160,
    borderRadius: 80,
    ...theme.shadows.lg,
    position: "relative",
    backgroundColor: theme.colors.surface,
    padding: 6,
  },
  puffyBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 80,
    borderTopWidth: 6,
    borderLeftWidth: 6,
    borderColor: "rgba(255, 255, 255, 0.8)",
  },
  photoContainer: {
    width: "100%",
    height: "100%",
    borderRadius: 74,
    overflow: "hidden",
    backgroundColor: "#F0F0F0",
  },
  photo: {
    width: "100%",
    height: "100%",
  },
  photoPlaceholder: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  photoPlaceholderText: {
    ...theme.typography.caption,
    color: "#fff",
    marginTop: 8,
    fontWeight: "900",
  },
  cameraOverlay: {
    position: "absolute",
    bottom: 4,
    right: 4,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 4,
    borderColor: theme.colors.surface,
    ...theme.shadows.md,
  },
  sectionTitle: {
    ...theme.typography.h3,
    fontSize: 18,
    color: theme.colors.text,
    marginTop: 24,
    marginBottom: 10,
    fontWeight: "800",
  },
  required: {
    fontSize: 12,
    color: theme.colors.primary,
    fontWeight: "800",
  },
  inputCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
  },
  textInput: {
    ...theme.typography.body,
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.text,
    flex: 1,
  },
  placeholder: {
    ...theme.typography.body,
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.textLight,
    flex: 1,
  },
  unit: {
    fontSize: 16,
    fontWeight: "800",
    color: theme.colors.textLight,
    marginLeft: 8,
  },
  genderRow: {
    flexDirection: "row",
    gap: 16,
  },
  genderButtonWrapper: {
    flex: 1,
  },
  genderButton: {
    borderRadius: 24,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
    height: 100,
  },
  genderButtonInactive: {
    backgroundColor: theme.colors.surface,
    ...theme.shadows.md,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.5)",
  },
  genderButtonActiveMale: {
    backgroundColor: "#74b9ff",
    ...theme.shadows.puffy,
  },
  genderButtonActiveFemale: {
    backgroundColor: "#fd79a8",
    ...theme.shadows.puffy,
  },
  puffyHighlight: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 24,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderColor: "rgba(255, 255, 255, 0.4)",
  },
  genderLabel: {
    fontSize: 15,
    fontWeight: "800",
    color: theme.colors.textLight,
    marginTop: 8,
  },
  genderLabelActive: {
    color: "#fff",
  },
  breedPicker: {
    marginTop: 12,
    padding: 0,
    maxHeight: 250,
  },
  breedScroll: {
    maxHeight: 250,
  },
  breedOption: {
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  breedOptionActive: {
    backgroundColor: theme.colors.primaryLight,
  },
  breedOptionText: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.text,
  },
  breedOptionTextActive: {
    color: theme.colors.primary,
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
});
