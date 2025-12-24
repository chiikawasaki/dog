import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
  Image,
  StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { Ionicons, MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import { Card, Button } from "../components";
import { theme } from "../utils/theme";
import {
  getTodayRecord,
  formatDistance,
  formatDuration,
  getDogProfile,
  getAllRecords,
} from "../utils/database";
import { DailyRecord, DogProfile, AppetiteRating } from "../types";

const { width } = Dimensions.get("window");

// シンプルな週間グラフコンポーネント
const WeeklyChart = ({ data, label }: { data: number[]; label: string }) => {
  const maxValue = Math.max(...data, 1);
  const days = ["月", "火", "水", "木", "金", "土", "日"];

  return (
    <View style={{ alignItems: "center" }}>
      <Text
        style={{
          fontSize: 13,
          color: theme.colors.textLight,
          marginBottom: 16,
          fontWeight: "700",
        }}
      >
        {label}
      </Text>
      <View
        style={{
          flexDirection: "row",
          height: 120,
          width: "100%",
          alignItems: "flex-end",
          justifyContent: "space-around",
          paddingHorizontal: 8,
        }}
      >
        {data.map((value, index) => (
          <View key={index} style={{ alignItems: "center", flex: 1 }}>
            <View
              style={{
                width: 28,
                height: 100,
                backgroundColor: "#FDFDFD",
                borderRadius: 14,
                overflow: "hidden",
                justifyContent: "flex-end",
                ...theme.shadows.sm,
              }}
            >
              <LinearGradient
                colors={[theme.colors.primaryLight, theme.colors.primary]}
                style={{
                  width: "100%",
                  borderRadius: 14,
                  minHeight: 6,
                  height: `${(value / maxValue) * 100}%`,
                  borderWidth: 1,
                  borderColor: "rgba(255, 255, 255, 0.3)",
                }}
              />
            </View>
            <Text
              style={{
                fontSize: 12,
                color: theme.colors.textLight,
                marginTop: 8,
                fontWeight: "700",
              }}
            >
              {days[index]}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

// 円形プログレスリング
const ProgressRing = ({
  progress,
  size,
  strokeWidth,
  children,
}: {
  progress: number;
  size: number;
  strokeWidth: number;
  children?: React.ReactNode;
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View
        style={{
          position: "absolute",
          borderColor: "rgba(255,255,255,0.2)",
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: strokeWidth,
        }}
      />
      <View
        style={{
          position: "absolute",
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: strokeWidth,
          borderColor: "transparent",
          borderTopColor: "#667eea",
          borderRightColor: progress > 25 ? "#667eea" : "transparent",
          borderBottomColor: progress > 50 ? "#764ba2" : "transparent",
          borderLeftColor: progress > 75 ? "#764ba2" : "transparent",
          transform: [{ rotate: "-90deg" }],
        }}
      />
      <View
        style={{
          position: "absolute",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </View>
    </View>
  );
};

// 食欲アイコン
const AppetiteIcon = ({ rating }: { rating: AppetiteRating }) => {
  switch (rating) {
    case 1:
      return (
        <MaterialCommunityIcons
          name="emoticon-sad-outline"
          size={32}
          color="#C8C8C8"
        />
      );
    case 2:
      return (
        <MaterialCommunityIcons
          name="emoticon-neutral-outline"
          size={32}
          color="#FFD9A8"
        />
      );
    case 3:
      return (
        <MaterialCommunityIcons
          name="emoticon-happy-outline"
          size={32}
          color="#BAE6E8"
        />
      );
    default:
      return (
        <MaterialCommunityIcons
          name="emoticon-neutral-outline"
          size={32}
          color="#FFD9A8"
        />
      );
  }
};

// 食事タイプアイコン
const MealTypeIcon = ({ type }: { type: string }) => {
  switch (type) {
    case "breakfast":
      return <Feather name="sunrise" size={24} color="#FFD9A8" />;
    case "lunch":
      return <Feather name="sun" size={24} color="#FFC8A3" />;
    case "dinner":
      return <Feather name="moon" size={24} color="#C5A3FF" />;
    default:
      return <MaterialCommunityIcons name="cookie" size={24} color="#FFB3BA" />;
  }
};

export const HomeScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [todayRecord, setTodayRecord] = useState<DailyRecord | null>(null);
  const [dogProfile, setDogProfile] = useState<DogProfile | null>(null);
  const [weeklyData, setWeeklyData] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    const record = await getTodayRecord();
    setTodayRecord(record);

    const profile = await getDogProfile();
    setDogProfile(profile);

    // 週間データを計算
    const allRecords = await getAllRecords();
    const weekData = calculateWeeklyData(allRecords);
    setWeeklyData(weekData);
  };

  const calculateWeeklyData = (records: DailyRecord[]): number[] => {
    const today = new Date();
    const weekData: number[] = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];

      const dayRecord = records.find((r) => r.date === dateStr);
      const totalDistance =
        dayRecord?.walks.reduce((sum, w) => sum + w.distance, 0) || 0;
      weekData.push(totalDistance / 1000); // km単位
    }

    return weekData;
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const totalDistance =
    todayRecord?.walks.reduce((sum, w) => sum + w.distance, 0) || 0;
  const totalDuration =
    todayRecord?.walks.reduce((sum, w) => sum + w.duration, 0) || 0;
  const totalMeals = todayRecord?.meals.length || 0;
  const walkCount = todayRecord?.walks.length || 0;

  // 目標達成率（仮に3km/日が目標）
  const dailyGoal = 3000; // meters
  const progressPercent = Math.min((totalDistance / dailyGoal) * 100, 100);

  const today = new Date();
  const dateString = `${today.getMonth() + 1}月${today.getDate()}日`;
  const dayNames = ["日", "月", "火", "水", "木", "金", "土"];
  const dayString = dayNames[today.getDay()];

  // 時間帯に応じた挨拶
  const hour = today.getHours();
  const greeting =
    hour < 12 ? "おはよう" : hour < 18 ? "こんにちは" : "こんばんは";

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.background,
        paddingTop: insets.top,
      }}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.primary}
          />
        }
      >
        {/* ヘッダー */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingHorizontal: 24,
            paddingVertical: 20,
          }}
        >
          <View>
            <Text
              style={{
                ...theme.typography.h1,
                fontSize: 32,
                color: theme.colors.text,
              }}
            >
              {dateString}（{dayString}）
            </Text>
          </View>
          <TouchableOpacity
            style={{
              position: "relative",
              ...theme.shadows.md,
            }}
            onPress={() => navigation.navigate("DogProfile")}
            activeOpacity={0.8}
          >
            {dogProfile?.photoUri ? (
              <Image
                source={{ uri: dogProfile.photoUri }}
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 32,
                  borderWidth: 4,
                  borderColor: theme.colors.surface,
                }}
              />
            ) : (
              <LinearGradient
                colors={[theme.colors.primaryLight, theme.colors.primary]}
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 32,
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 4,
                  borderColor: theme.colors.surface,
                }}
              >
                <MaterialCommunityIcons name="dog" size={32} color="#fff" />
              </LinearGradient>
            )}
            {dogProfile?.name && (
              <View
                style={{
                  position: "absolute",
                  bottom: 0,
                  right: 0,
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  backgroundColor: theme.colors.primary,
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 3,
                  borderColor: theme.colors.surface,
                }}
              >
                <Text
                  style={{ fontSize: 12, fontWeight: "900", color: "#fff" }}
                >
                  {dogProfile.name.charAt(0)}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* 今日の目標達成カード */}
        <Card
          variant="puffy"
          style={{
            marginHorizontal: 20,
            padding: 24,
            backgroundColor: theme.colors.primaryLight,
            borderColor: "transparent",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  color: theme.colors.text,
                  fontWeight: "800",
                  fontSize: 22,
                }}
              >
                今日の達成度
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  color: theme.colors.text,
                  marginTop: 6,
                  fontWeight: "700",
                }}
              >
                {dogProfile?.name || "うちの子"}と{walkCount}回お散歩
              </Text>
              <View style={{ flexDirection: "row", marginTop: 24 }}>
                <View style={{ marginRight: 24 }}>
                  <Text
                    style={{
                      fontSize: 26,
                      fontWeight: "900",
                      color: theme.colors.text,
                    }}
                  >
                    {formatDistance(totalDistance)}
                  </Text>
                  <Text
                    style={{
                      fontSize: 13,
                      color: theme.colors.textLight,
                      marginTop: 2,
                      fontWeight: "700",
                    }}
                  >
                    距離
                  </Text>
                </View>
                <View
                  style={{
                    width: 2,
                    height: 40,
                    backgroundColor: "rgba(0,0,0,0.05)",
                    marginRight: 24,
                  }}
                />
                <View style={{ marginRight: 24 }}>
                  <Text
                    style={{
                      fontSize: 26,
                      fontWeight: "900",
                      color: theme.colors.text,
                    }}
                  >
                    {formatDuration(totalDuration)}
                  </Text>
                  <Text
                    style={{
                      fontSize: 13,
                      color: theme.colors.textLight,
                      marginTop: 2,
                      fontWeight: "700",
                    }}
                  >
                    時間
                  </Text>
                </View>
              </View>
            </View>
            <View style={{ alignItems: "center" }}>
              <View
                style={{
                  width: 90,
                  height: 90,
                  borderRadius: 45,
                  backgroundColor: theme.colors.surface,
                  alignItems: "center",
                  justifyContent: "center",
                  ...theme.shadows.puffy,
                  borderWidth: 1,
                  borderColor: "rgba(255,255,255,0.8)",
                }}
              >
                <View
                  style={{
                    ...StyleSheet.absoluteFillObject,
                    borderRadius: 45,
                    borderTopWidth: 4,
                    borderLeftWidth: 4,
                    borderColor: "rgba(255,255,255,0.8)",
                  }}
                />
                <Text
                  style={{
                    fontSize: 24,
                    fontWeight: "900",
                    color: theme.colors.primaryDark,
                  }}
                >
                  {Math.round(progressPercent)}%
                </Text>
                <Text
                  style={{
                    fontSize: 11,
                    color: theme.colors.textLight,
                    fontWeight: "800",
                  }}
                >
                  達成
                </Text>
              </View>
            </View>
          </View>
        </Card>

        {/* 週間グラフ */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 24,
            marginTop: 32,
            marginBottom: 16,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: theme.colors.primaryLight,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons
                name="stats-chart"
                size={18}
                color={theme.colors.primaryDark}
              />
            </View>
            <Text
              style={{
                fontSize: 20,
                fontWeight: "900",
                color: theme.colors.text,
              }}
            >
              週間レポート
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate("History")}
            style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
          >
            <Text
              style={{
                fontSize: 14,
                color: theme.colors.primaryDark,
                fontWeight: "800",
              }}
            >
              もっと見る
            </Text>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={theme.colors.primaryDark}
            />
          </TouchableOpacity>
        </View>
        <Card
          variant="puffy"
          style={{
            marginHorizontal: 20,
            padding: 24,
          }}
        >
          <WeeklyChart data={weeklyData} label="散歩距離 (km)" />
        </Card>

        {/* 今日のごはん */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 24,
            marginTop: 32,
            marginBottom: 16,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: theme.colors.primaryLight,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <MaterialCommunityIcons
                name="food-drumstick"
                size={18}
                color={theme.colors.primaryDark}
              />
            </View>
            <Text
              style={{
                fontSize: 20,
                fontWeight: "900",
                color: theme.colors.text,
              }}
            >
              今日のごはん
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => navigation.navigate("Meal")}
            style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
          >
            <Text
              style={{
                fontSize: 14,
                color: theme.colors.primaryDark,
                fontWeight: "800",
              }}
            >
              記録する
            </Text>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={theme.colors.primaryDark}
            />
          </TouchableOpacity>
        </View>
        {todayRecord?.meals && todayRecord.meals.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingBottom: 8,
              gap: 16,
            }}
          >
            {todayRecord.meals.map((meal) => (
              <Card
                key={meal.id}
                variant="puffy"
                style={{
                  padding: 20,
                  width: 120,
                  alignItems: "center",
                }}
              >
                <View style={{ alignItems: "center", marginBottom: 12 }}>
                  <MealTypeIcon type={meal.type} />
                  <Text
                    style={{
                      fontSize: 13,
                      color: theme.colors.textLight,
                      marginTop: 6,
                      fontWeight: "800",
                    }}
                  >
                    {meal.type === "breakfast"
                      ? "あさごはん"
                      : meal.type === "lunch"
                      ? "ひるごはん"
                      : meal.type === "dinner"
                      ? "よるごはん"
                      : "おやつ"}
                  </Text>
                </View>
                <AppetiteIcon rating={meal.appetiteRating} />
                {meal.amount && (
                  <Text
                    style={{
                      fontSize: 15,
                      color: theme.colors.primary,
                      fontWeight: "900",
                      marginTop: 8,
                    }}
                  >
                    {meal.amount}g
                  </Text>
                )}
              </Card>
            ))}
          </ScrollView>
        ) : (
          <Card
            variant="puffy"
            style={{
              marginHorizontal: 20,
              padding: 32,
              alignItems: "center",
              backgroundColor: "#FDFDFD",
            }}
          >
            <MaterialCommunityIcons
              name="food-off"
              size={56}
              color="#EEE"
              style={{ alignSelf: "center" }}
            />
            <Text
              style={{
                fontSize: 16,
                color: theme.colors.textLight,
                fontWeight: "700",
                marginTop: 16,
              }}
            >
              まだ記録がありません
            </Text>
          </Card>
        )}

        {/* 今日のお散歩リスト */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 24,
            marginTop: 32,
            marginBottom: 16,
            gap: 10,
          }}
        >
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: theme.colors.primaryLight,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <MaterialCommunityIcons
              name="paw"
              size={18}
              color={theme.colors.primary}
            />
          </View>
          <Text
            style={{
              fontSize: 20,
              fontWeight: "900",
              color: theme.colors.text,
            }}
          >
            今日のお散歩
          </Text>
        </View>
        {todayRecord?.walks && todayRecord.walks.length > 0 ? (
          todayRecord.walks.map((walk, index) => (
            <Card
              key={walk.id}
              variant="puffy"
              style={{
                marginHorizontal: 20,
                marginBottom: 16,
                padding: 20,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View style={{ marginRight: 20 }}>
                  <View
                    style={{
                      backgroundColor: theme.colors.primary,
                      width: 50,
                      height: 50,
                      borderRadius: 25,
                      alignItems: "center",
                      justifyContent: "center",
                      ...theme.shadows.puffy,
                      borderWidth: 1,
                      borderColor: "rgba(255, 255, 255, 0.4)",
                    }}
                  >
                    <Text
                      style={{ fontSize: 20, fontWeight: "900", color: "#fff" }}
                    >
                      {index + 1}
                    </Text>
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: 17,
                      fontWeight: "800",
                      color: theme.colors.text,
                    }}
                  >
                    {new Date(walk.startTime).toLocaleTimeString("ja-JP", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                    {" → "}
                    {new Date(walk.endTime).toLocaleTimeString("ja-JP", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                  <View style={{ flexDirection: "row", marginTop: 8, gap: 20 }}>
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <Ionicons
                        name="location"
                        size={16}
                        color={theme.colors.primary}
                      />
                      <Text
                        style={{
                          fontSize: 14,
                          color: theme.colors.textLight,
                          fontWeight: "700",
                        }}
                      >
                        {formatDistance(walk.distance)}
                      </Text>
                    </View>
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <Feather
                        name="clock"
                        size={16}
                        color={theme.colors.primary}
                      />
                      <Text
                        style={{
                          fontSize: 14,
                          color: theme.colors.textLight,
                          fontWeight: "700",
                        }}
                      >
                        {formatDuration(walk.duration)}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
              {walk.memo && (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginTop: 16,
                    paddingTop: 16,
                    borderTopWidth: 2,
                    borderTopColor: "#F8F8F8",
                    gap: 10,
                  }}
                >
                  <Feather
                    name="message-circle"
                    size={16}
                    color={theme.colors.textLight}
                  />
                  <Text
                    style={{
                      fontSize: 14,
                      color: theme.colors.textLight,
                      flex: 1,
                      fontWeight: "600",
                    }}
                  >
                    {walk.memo}
                  </Text>
                </View>
              )}
            </Card>
          ))
        ) : (
          <Card
            variant="puffy"
            style={{
              marginHorizontal: 20,
              padding: 40,
              alignItems: "center",
              backgroundColor: "#FDFDFD",
            }}
          >
            <MaterialCommunityIcons name="dog-side" size={64} color="#EEE" />
            <Text
              style={{
                fontSize: 16,
                color: theme.colors.textLight,
                fontWeight: "700",
                marginTop: 20,
                textAlign: "center",
              }}
            >
              お散歩の記録がありません
            </Text>
            <Button
              title="お散歩に行く"
              onPress={() => navigation.navigate("Walk")}
              variant="primary"
              size="medium"
              style={{ marginTop: 24 }}
            />
          </Card>
        )}

        <View style={{ height: 140 }} />
      </ScrollView>

      {/* お散歩FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate("Walk")}
        activeOpacity={0.9}
      >
        <View
          style={[
            styles.fabGradient,
            { backgroundColor: theme.colors.primary },
          ]}
        >
          <View />
          <MaterialCommunityIcons name="paw" size={32} color="#fff" />
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    bottom: 110,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    ...theme.shadows.lg,
    shadowColor: theme.colors.primaryDark,
    shadowOpacity: 0.3,
  },
  fabGradient: {
    width: "100%",
    height: "100%",
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  fabHighlight: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 32,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderColor: "rgba(255, 255, 255, 0.4)",
  },
});
