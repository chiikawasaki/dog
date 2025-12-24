import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Alert,
  TextInput,
  Modal,
  TouchableOpacity,
  Platform,
  ScrollView,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as ExpoLocation from "expo-location";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import {
  Button,
  Card,
  MapView,
  Marker,
  Polyline,
  PROVIDER_DEFAULT,
} from "../components";
import { theme } from "../utils/theme";
import {
  addWalkRecord,
  formatDistance,
  formatDuration,
} from "../utils/database";
import { Location } from "../types";

export const WalkScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const mapRef = useRef<any>(null);
  const locationSubscription = useRef<ExpoLocation.LocationSubscription | null>(
    null
  );

  const [isWalking, setIsWalking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [route, setRoute] = useState<Location[]>([]);
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [distance, setDistance] = useState(0);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [memo, setMemo] = useState("");
  const [hasPermission, setHasPermission] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // 位置情報の権限を取得
  useEffect(() => {
    (async () => {
      const { status } = await ExpoLocation.requestForegroundPermissionsAsync();
      if (status === "granted") {
        setHasPermission(true);
        const location = await ExpoLocation.getCurrentPositionAsync({});
        setCurrentLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          timestamp: location.timestamp,
        });
      } else {
        Alert.alert(
          "位置情報が必要です",
          "お散歩の記録には位置情報の許可が必要です。設定から許可してください。"
        );
      }
    })();

    return () => {
      if (locationSubscription.current) {
        locationSubscription.current.remove();
      }
    };
  }, []);

  // 経過時間の更新
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isWalking && !isPaused && startTime) {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - startTime.getTime()) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isWalking, isPaused, startTime]);

  // 2点間の距離を計算（メートル）
  const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number => {
    const R = 6371e3;
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  // お散歩開始
  const startWalk = async () => {
    if (!hasPermission) {
      const { status } = await ExpoLocation.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("位置情報の許可が必要です");
        return;
      }
      setHasPermission(true);
    }

    setIsWalking(true);
    setIsPaused(false);
    setStartTime(new Date());
    setRoute([]);
    setDistance(0);
    setElapsedTime(0);

    // 位置情報の追跡を開始
    locationSubscription.current = await ExpoLocation.watchPositionAsync(
      {
        accuracy: ExpoLocation.Accuracy.High,
        distanceInterval: 5,
        timeInterval: 3000,
      },
      (location) => {
        const newLocation: Location = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          timestamp: location.timestamp,
        };

        setCurrentLocation(newLocation);

        if (!isPaused) {
          setRoute((prevRoute) => {
            if (prevRoute.length > 0) {
              const lastLocation = prevRoute[prevRoute.length - 1];
              const newDistance = calculateDistance(
                lastLocation.latitude,
                lastLocation.longitude,
                newLocation.latitude,
                newLocation.longitude
              );
              setDistance((prev) => prev + newDistance);
            }
            return [...prevRoute, newLocation];
          });
        }

        // 地図を現在位置に移動（ネイティブのみ）
        if (Platform.OS !== "web" && mapRef.current) {
          mapRef.current.animateToRegion({
            latitude: newLocation.latitude,
            longitude: newLocation.longitude,
            latitudeDelta: 0.005,
            longitudeDelta: 0.005,
          });
        }
      }
    );
  };

  // お散歩一時停止/再開
  const togglePause = () => {
    setIsPaused(!isPaused);
  };

  // お散歩終了
  const endWalk = () => {
    if (locationSubscription.current) {
      locationSubscription.current.remove();
    }
    setShowSaveModal(true);
  };

  // 記録を保存
  const saveWalk = async () => {
    if (!startTime) return;

    setIsSaving(true);

    try {
      const endTime = new Date();
      await addWalkRecord({
        date: startTime.toISOString(),
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        duration: Math.round(elapsedTime / 60),
        distance: Math.round(distance),
        route: route,
        memo: memo.trim() || undefined,
      });

      // リセット
      setIsWalking(false);
      setIsPaused(false);
      setRoute([]);
      setDistance(0);
      setElapsedTime(0);
      setMemo("");
      setShowSaveModal(false);
      setStartTime(null);

      Alert.alert("保存しました！", "お散歩お疲れさまでした！");
    } catch (error) {
      Alert.alert("エラー", "保存に失敗しました。もう一度お試しください。");
    } finally {
      setIsSaving(false);
    }
  };

  // 記録を破棄
  const discardWalk = () => {
    Alert.alert("記録を破棄しますか？", "この散歩の記録は保存されません。", [
      { text: "キャンセル", style: "cancel" },
      {
        text: "破棄する",
        style: "destructive",
        onPress: () => {
          setIsWalking(false);
          setIsPaused(false);
          setRoute([]);
          setDistance(0);
          setElapsedTime(0);
          setMemo("");
          setShowSaveModal(false);
          setStartTime(null);
        },
      },
    ]);
  };

  const formatTime = (seconds: number): string => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, "0")}:${secs
        .toString()
        .padStart(2, "0")}`;
    }
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const renderMap = () => {
    if (Platform.OS === "web") {
      return <MapView />;
    }

    if (!currentLocation) {
      return (
        <View style={styles.loadingMap}>
          <Ionicons name="location" size={32} color={theme.colors.primary} />
          <Text style={styles.loadingText}>位置情報を取得中...</Text>
        </View>
      );
    }

    return (
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_DEFAULT}
        initialRegion={{
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        showsUserLocation
        showsMyLocationButton
      >
        {/* 歩いたルート */}
        {route.length > 1 && (
          <Polyline
            coordinates={route.map((loc) => ({
              latitude: loc.latitude,
              longitude: loc.longitude,
            }))}
            strokeColor={theme.colors.primaryDark}
            strokeWidth={6}
          />
        )}

        {/* スタート地点 */}
        {route.length > 0 && (
          <Marker
            coordinate={{
              latitude: route[0].latitude,
              longitude: route[0].longitude,
            }}
            title="スタート"
          />
        )}
      </MapView>
    );
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* 地図 */}
          <View style={styles.mapContainer}>{renderMap()}</View>

          {/* ステータスバー */}
          {isWalking && (
            <View style={styles.statusBarContainer}>
              <LinearGradient
                colors={
                  isPaused
                    ? [theme.colors.primaryLight, theme.colors.primary]
                    : [theme.colors.primaryLight, theme.colors.primaryDark]
                }
                style={styles.statusBar}
              >
                <View style={styles.puffyHighlightSmall} />
                {isPaused ? (
                  <Ionicons name="pause" size={18} color="#fff" />
                ) : (
                  <MaterialCommunityIcons
                    name="dog-side"
                    size={22}
                    color="#fff"
                  />
                )}
                <Text style={styles.statusText}>
                  {isPaused ? "休憩中..." : "お散歩中！"}
                </Text>
              </LinearGradient>
            </View>
          )}

          {/* 統計パネル */}
          <View style={styles.statsPanel}>
            <View style={styles.puffyHighlight} />
            <View style={styles.stat}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: theme.colors.primaryLight },
                ]}
              >
                <Feather
                  name="clock"
                  size={20}
                  color={theme.colors.primaryDark}
                />
              </View>
              <Text style={styles.statLabel}>時間</Text>
              <Text style={styles.statValue}>{formatTime(elapsedTime)}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: theme.colors.primaryLight },
                ]}
              >
                <Ionicons
                  name="location"
                  size={20}
                  color={theme.colors.primary}
                />
              </View>
              <Text style={styles.statLabel}>距離</Text>
              <Text style={styles.statValue}>{formatDistance(distance)}</Text>
            </View>
          </View>

          {/* コントロールボタン */}
          <View style={styles.controls}>
            {!isWalking ? (
              <Button
                title="お散歩をはじめる"
                onPress={startWalk}
                disabled={Platform.OS !== "web" && !currentLocation}
                variant="primary"
                size="large"
                icon={
                  <MaterialCommunityIcons
                    name="dog-side"
                    size={28}
                    color="#fff"
                  />
                }
              />
            ) : (
              <View style={styles.walkingControls}>
                <TouchableOpacity
                  style={styles.pauseButtonWrapper}
                  onPress={togglePause}
                  activeOpacity={0.9}
                >
                  <View style={styles.pauseButton}>
                    <View style={styles.puffyHighlight} />
                    <Ionicons
                      name={isPaused ? "play" : "pause"}
                      size={28}
                      color={theme.colors.text}
                    />
                    <Text style={styles.controlButtonText}>
                      {isPaused ? "再開" : "一時停止"}
                    </Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.stopButtonWrapper}
                  onPress={endWalk}
                  activeOpacity={0.9}
                >
                  <LinearGradient
                    colors={[theme.colors.primaryLight, theme.colors.primary]}
                    style={styles.stopButton}
                  >
                    <View style={styles.puffyHighlight} />
                    <Ionicons name="stop" size={28} color="#fff" />
                    <Text style={styles.stopButtonText}>終了</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>

        {/* 保存モーダル */}
        <Modal
          visible={showSaveModal}
          animationType="fade"
          transparent
          onRequestClose={() => setShowSaveModal(false)}
        >
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
              <KeyboardAvoidingView
                style={styles.modalContainer}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
              >
                <Card variant="puffy" style={styles.modalContent}>
                  <View style={styles.modalTitleRow}>
                    <View style={styles.iconCircle}>
                      <MaterialCommunityIcons
                        name="paw"
                        size={28}
                        color={theme.colors.primary}
                      />
                    </View>
                    <Text style={styles.modalTitle}>お散歩完了！</Text>
                  </View>

                  <View style={styles.modalStats}>
                    <View style={styles.puffyHighlightSmall} />
                    <View style={styles.modalStat}>
                      <Text style={styles.modalStatLabel}>時間</Text>
                      <Text style={styles.modalStatValue}>
                        {formatDuration(Math.round(elapsedTime / 60))}
                      </Text>
                    </View>
                    <View style={styles.modalStatDivider} />
                    <View style={styles.modalStat}>
                      <Text style={styles.modalStatLabel}>距離</Text>
                      <Text style={styles.modalStatValue}>
                        {formatDistance(distance)}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.inputLabel}>メモ</Text>
                  <TextInput
                    style={styles.memoInput}
                    placeholder="今日のお散歩はどうでしたか？"
                    placeholderTextColor={theme.colors.textLight}
                    value={memo}
                    onChangeText={setMemo}
                    multiline
                    numberOfLines={3}
                    returnKeyType="done"
                    blurOnSubmit={true}
                    onSubmitEditing={Keyboard.dismiss}
                  />

                  <View style={styles.modalButtons}>
                    <Button
                      title="保存"
                      onPress={saveWalk}
                      loading={isSaving}
                      variant="primary"
                      style={{ flex: 2 }}
                    />
                    <Button
                      title="破棄"
                      onPress={discardWalk}
                      variant="outline"
                      disabled={isSaving}
                      style={{ flex: 1 }}
                    />
                  </View>
                </Card>
              </KeyboardAvoidingView>
            </TouchableWithoutFeedback>
          </View>
        </Modal>
      </View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  mapContainer: {
    height: 380,
    borderRadius: 40,
    margin: 20,
    overflow: "hidden",
    ...theme.shadows.lg,
    borderWidth: 6,
    borderColor: theme.colors.surface,
  },
  map: {
    flex: 1,
  },
  loadingMap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.primaryLight,
    gap: 12,
  },
  loadingText: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.text,
  },
  statusBarContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  statusBar: {
    padding: 12,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    ...theme.shadows.puffy,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.4)",
  },
  statusText: {
    fontSize: 16,
    color: "#FFF",
    fontWeight: "900",
    textShadowColor: "rgba(0, 0, 0, 0.1)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  statsPanel: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginBottom: 24,
    padding: 24,
    backgroundColor: theme.colors.surface,
    borderRadius: 32,
    ...theme.shadows.md,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.5)",
    position: "relative",
  },
  puffyHighlight: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 32,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderColor: "rgba(255, 255, 255, 0.8)",
  },
  puffyHighlightSmall: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 20,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: "rgba(255, 255, 255, 0.4)",
  },
  stat: {
    flex: 1,
    alignItems: "center",
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 13,
    fontWeight: "800",
    color: theme.colors.textLight,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 28,
    fontWeight: "900",
    color: theme.colors.text,
  },
  statDivider: {
    width: 2,
    backgroundColor: "#F0F0F0",
    marginHorizontal: 16,
    height: "80%",
    alignSelf: "center",
  },
  controls: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  walkingControls: {
    flexDirection: "row",
    gap: 16,
    height: 80,
  },
  pauseButtonWrapper: {
    flex: 1,
  },
  pauseButton: {
    flex: 1,
    borderRadius: 24,
    backgroundColor: theme.colors.surface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    ...theme.shadows.md,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.5)",
  },
  stopButtonWrapper: {
    flex: 1,
  },
  stopButton: {
    flex: 1,
    borderRadius: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    ...theme.shadows.puffy,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  controlButtonText: {
    fontSize: 18,
    color: theme.colors.text,
    fontWeight: "900",
  },
  stopButtonText: {
    fontSize: 18,
    color: "#FFF",
    fontWeight: "900",
    textShadowColor: "rgba(0, 0, 0, 0.1)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "center",
    padding: 24,
  },
  modalContainer: {
    width: "100%",
  },
  modalContent: {
    padding: 32,
    borderRadius: 40,
  },
  modalTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
    gap: 12,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    ...theme.shadows.sm,
  },
  modalTitle: {
    fontSize: 26,
    fontWeight: "900",
    color: theme.colors.text,
  },
  modalStats: {
    flexDirection: "row",
    backgroundColor: "#F8F8F8",
    borderRadius: 24,
    padding: 20,
    marginBottom: 24,
    position: "relative",
  },
  modalStat: {
    flex: 1,
    alignItems: "center",
  },
  modalStatLabel: {
    fontSize: 13,
    fontWeight: "800",
    color: theme.colors.textLight,
    marginBottom: 4,
  },
  modalStatValue: {
    fontSize: 22,
    fontWeight: "900",
    color: theme.colors.text,
  },
  modalStatDivider: {
    width: 2,
    backgroundColor: "#EEE",
    marginHorizontal: 12,
  },
  inputLabel: {
    fontSize: 16,
    color: theme.colors.text,
    fontWeight: "800",
    marginBottom: 10,
  },
  memoInput: {
    backgroundColor: "#F8F8F8",
    borderRadius: 24,
    padding: 20,
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.text,
    minHeight: 100,
    textAlignVertical: "top",
    marginBottom: 24,
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
  },
});
