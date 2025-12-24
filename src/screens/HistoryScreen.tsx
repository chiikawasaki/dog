import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
  Platform,
  Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons, Feather } from "@expo/vector-icons";
import {
  Card,
  EmptyState,
  MapView,
  Polyline,
  PROVIDER_DEFAULT,
} from "../components";
import { theme } from "../utils/theme";
import {
  getAllRecords,
  formatDistance,
  formatDuration,
} from "../utils/database";
import { DailyRecord, WalkRecord, MealRecord, AppetiteRating } from "../types";

const { width } = Dimensions.get("window");

const mealTypeLabels: Record<string, { label: string; icon: React.ReactNode }> =
  {
    breakfast: {
      label: "朝",
      icon: <Feather name="sunrise" size={16} color="#FFD9A8" />,
    },
    lunch: {
      label: "昼",
      icon: <Feather name="sun" size={16} color="#FFC8A3" />,
    },
    dinner: {
      label: "夜",
      icon: <Feather name="moon" size={16} color="#C5A3FF" />,
    },
    snack: {
      label: "おやつ",
      icon: <MaterialCommunityIcons name="cookie" size={16} color="#FFB3BA" />,
    },
  };

const AppetiteIcon = ({
  rating,
  size = 24,
}: {
  rating: AppetiteRating;
  size?: number;
}) => {
  switch (rating) {
    case 1:
      return (
        <MaterialCommunityIcons
          name="emoticon-sad-outline"
          size={size}
          color="#C8C8C8"
        />
      );
    case 2:
      return (
        <MaterialCommunityIcons
          name="emoticon-neutral-outline"
          size={size}
          color="#FFD9A8"
        />
      );
    case 3:
      return (
        <MaterialCommunityIcons
          name="emoticon-happy-outline"
          size={size}
          color="#BAE6E8"
        />
      );
    default:
      return (
        <MaterialCommunityIcons
          name="emoticon-neutral-outline"
          size={size}
          color="#FFD9A8"
        />
      );
  }
};

// 統計サマリーコンポーネント
const StatsSummary = ({ records }: { records: DailyRecord[] }) => {
  const stats = useMemo(() => {
    const totalWalks = records.reduce((sum, r) => sum + r.walks.length, 0);
    const totalDistance = records.reduce(
      (sum, r) => sum + r.walks.reduce((s, w) => s + w.distance, 0),
      0
    );
    const totalMeals = records.reduce((sum, r) => sum + r.meals.length, 0);
    const avgDistance = records.length > 0 ? totalDistance / records.length : 0;

    return { totalWalks, totalDistance, totalMeals, avgDistance };
  }, [records]);

  return (
    <View style={styles.statsSummary}>
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <View />
          <View
            style={[
              styles.statIconBox,
              { backgroundColor: theme.colors.primary },
            ]}
          >
            <MaterialCommunityIcons name="dog-side" size={22} color="#fff" />
          </View>
          <Text style={styles.statValue}>{stats.totalWalks}</Text>
          <Text style={styles.statLabel}>総散歩回数</Text>
        </View>
        <View style={styles.statBox}>
          <View />
          <View
            style={[
              styles.statIconBox,
              { backgroundColor: theme.colors.primary },
            ]}
          >
            <Ionicons name="location" size={22} color="#fff" />
          </View>
          <Text style={styles.statValue}>
            {formatDistance(stats.totalDistance)}
          </Text>
          <Text style={styles.statLabel}>総距離</Text>
        </View>
      </View>
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
            <View />
          <View
            style={[
              styles.statIconBox,
              { backgroundColor: theme.colors.primary },
            ]}
          >
            <Ionicons name="stats-chart" size={22} color="#fff" />
          </View>
          <Text style={styles.statValue}>
            {formatDistance(stats.avgDistance)}
          </Text>
          <Text style={styles.statLabel}>1日平均</Text>
        </View>
        <View style={styles.statBox}>
          <View />
          <View
            style={[
              styles.statIconBox,
              { backgroundColor: theme.colors.primary },
            ]}
          >
            <MaterialCommunityIcons
              name="food-drumstick"
              size={22}
              color="#fff"
            />
          </View>
          <Text style={styles.statValue}>{stats.totalMeals}</Text>
          <Text style={styles.statLabel}>総食事回数</Text>
        </View>
      </View>
    </View>
  );
};

// 週間チャートコンポーネント
const WeeklyDistanceChart = ({ records }: { records: DailyRecord[] }) => {
  const weekData = useMemo(() => {
    const today = new Date();
    const data: { day: string; distance: number; isToday: boolean }[] = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];
      const dayNames = ["日", "月", "火", "水", "木", "金", "土"];

      const dayRecord = records.find((r) => r.date === dateStr);
      const distance =
        dayRecord?.walks.reduce((sum, w) => sum + w.distance, 0) || 0;

      data.push({
        day: dayNames[date.getDay()],
        distance: distance / 1000,
        isToday: i === 0,
      });
    }

    return data;
  }, [records]);

  const maxDistance = Math.max(...weekData.map((d) => d.distance), 1);

  return (
    <Card variant="puffy" style={styles.chartCard}>
      <View style={styles.chartTitleRow}>
        <View style={styles.statIconSmall}>
          <Ionicons name="stats-chart" size={16} color={theme.colors.primary} />
        </View>
        <Text style={styles.chartTitle}>週間散歩距離</Text>
      </View>
      <View style={styles.chart}>
        {weekData.map((item, index) => (
          <View key={index} style={styles.chartColumn}>
            <View style={styles.chartBarWrapper}>
              <LinearGradient
                colors={
                  item.isToday
                    ? [theme.colors.primaryLight, theme.colors.primaryDark]
                    : [theme.colors.primaryLight, theme.colors.primary]
                }
                style={[
                  styles.chartBarFill,
                  { height: `${(item.distance / maxDistance) * 100}%` },
                ]}
              >
                <View style={styles.puffyHighlightBar} />
              </LinearGradient>
            </View>
            <Text
              style={[
                styles.chartValue,
                item.isToday && styles.chartValueToday,
              ]}
            >
              {item.distance.toFixed(1)}
            </Text>
            <Text
              style={[
                styles.chartDayLabel,
                item.isToday && styles.chartDayToday,
              ]}
            >
              {item.day}
            </Text>
          </View>
        ))}
      </View>
      <Text style={styles.chartUnit}>単位: km</Text>
    </Card>
  );
};

// 食欲トレンドコンポーネント
const AppetiteTrend = ({ records }: { records: DailyRecord[] }) => {
  const trendData = useMemo(() => {
    const last7Days = records.slice(0, 7);
    return last7Days.map((record) => {
      const avgAppetite =
        record.meals.length > 0
          ? record.meals.reduce((sum, m) => sum + (m.appetiteRating || 2), 0) /
            record.meals.length
          : 0;
      return {
        date: record.date,
        avg: avgAppetite,
        count: record.meals.length,
      };
    });
  }, [records]);

  if (trendData.length === 0) return null;

  return (
    <Card style={styles.trendCard}>
      <View style={styles.chartTitleRow}>
        <MaterialCommunityIcons
          name="food-drumstick"
          size={18}
          color="#FFB3BA"
        />
        <Text style={styles.chartTitle}>食欲トレンド（直近7日）</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.trendRow}>
          {trendData.map((item, index) => (
            <View key={index} style={styles.trendItem}>
              {item.count === 0 ? (
                <Feather name="minus" size={28} color="#ccc" />
              ) : (
                <AppetiteIcon
                  rating={Math.round(item.avg) as AppetiteRating}
                  size={28}
                />
              )}
              <Text style={styles.trendDate}>
                {new Date(item.date).getDate()}日
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </Card>
  );
};

export const HistoryScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const [records, setRecords] = useState<DailyRecord[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedWalk, setExpandedWalk] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"stats" | "list">("stats");

  const loadRecords = async () => {
    const allRecords = await getAllRecords();
    setRecords(allRecords);
  };

  useFocusEffect(
    useCallback(() => {
      loadRecords();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRecords();
    setRefreshing(false);
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const dayNames = ["日", "月", "火", "水", "木", "金", "土"];
    const dayName = dayNames[date.getDay()];
    return `${month}/${day}（${dayName}）`;
  };

  const isToday = (dateString: string): boolean => {
    const today = new Date().toISOString().split("T")[0];
    return dateString === today;
  };

  const getRouteCenter = (route: { latitude: number; longitude: number }[]) => {
    if (route.length === 0) return null;
    const lats = route.map((r) => r.latitude);
    const lngs = route.map((r) => r.longitude);
    return {
      latitude: (Math.min(...lats) + Math.max(...lats)) / 2,
      longitude: (Math.min(...lngs) + Math.max(...lngs)) / 2,
      latitudeDelta: Math.max(
        0.01,
        (Math.max(...lats) - Math.min(...lats)) * 1.5
      ),
      longitudeDelta: Math.max(
        0.01,
        (Math.max(...lngs) - Math.min(...lngs)) * 1.5
      ),
    };
  };

  const renderWalkItem = (walk: WalkRecord) => {
    const isExpanded = expandedWalk === walk.id;
    const routeCenter = getRouteCenter(walk.route);
    const canShowMap =
      Platform.OS !== "web" && walk.route.length > 1 && routeCenter;

    return (
      <TouchableOpacity
        key={walk.id}
        activeOpacity={0.9}
        onPress={() =>
          canShowMap && setExpandedWalk(isExpanded ? null : walk.id)
        }
      >
        <View style={styles.walkItem}>
          <View style={styles.walkItemRow}>
            <LinearGradient
              colors={["#C5A3FF", "#B8A3FF"]}
              style={styles.walkItemIcon}
            >
              <MaterialCommunityIcons name="dog-side" size={16} color="#fff" />
            </LinearGradient>
            <View style={styles.walkItemInfo}>
              <Text style={styles.walkItemTime}>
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
              <View style={styles.walkItemStats}>
                <View style={styles.walkStatItem}>
                  <Ionicons name="location" size={12} color="#FFB3BA" />
                  <Text style={styles.walkItemStat}>
                    {formatDistance(walk.distance)}
                  </Text>
                </View>
                <View style={styles.walkStatItem}>
                  <Feather name="clock" size={12} color="#FFB3BA" />
                  <Text style={styles.walkItemStat}>
                    {formatDuration(walk.duration)}
                  </Text>
                </View>
              </View>
            </View>
            {canShowMap && (
              <Feather
                name={isExpanded ? "chevron-up" : "chevron-down"}
                size={16}
                color="#999"
              />
            )}
          </View>

          {isExpanded && canShowMap && (
            <View style={styles.mapContainer}>
              <MapView
                style={styles.miniMap}
                provider={PROVIDER_DEFAULT}
                initialRegion={routeCenter}
                scrollEnabled={false}
                zoomEnabled={false}
                pitchEnabled={false}
                rotateEnabled={false}
              >
                <Polyline
                  coordinates={walk.route.map((loc) => ({
                    latitude: loc.latitude,
                    longitude: loc.longitude,
                  }))}
                  strokeColor="#C5A3FF"
                  strokeWidth={4}
                />
              </MapView>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderMealItem = (meal: MealRecord) => {
    const typeInfo = mealTypeLabels[meal.type] || {
      label: "ごはん",
      icon: <MaterialCommunityIcons name="food" size={16} color="#FFB3BA" />,
    };

    return (
      <View key={meal.id} style={styles.mealItem}>
        <View style={[styles.mealItemIcon, { backgroundColor: "#e8f5e9" }]}>
          {typeInfo.icon}
        </View>
        <View style={styles.mealItemInfo}>
          <Text style={styles.mealItemType}>{typeInfo.label}</Text>
          <Text style={styles.mealItemTime}>
            {new Date(meal.time).toLocaleTimeString("ja-JP", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        </View>
        <AppetiteIcon rating={meal.appetiteRating} />
        {meal.amount && (
          <Text style={styles.mealItemAmount}>{meal.amount}g</Text>
        )}
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* ヘッダー */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons name="stats-chart" size={24} color="#FFB3BA" />
          <Text style={styles.title}>記録・統計</Text>
        </View>
        <View style={styles.viewToggle}>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              viewMode === "stats" && styles.toggleButtonActive,
            ]}
            onPress={() => setViewMode("stats")}
          >
            <Text
              style={[
                styles.toggleText,
                viewMode === "stats" && styles.toggleTextActive,
              ]}
            >
              統計
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              viewMode === "list" && styles.toggleButtonActive,
            ]}
            onPress={() => setViewMode("list")}
          >
            <Text
              style={[
                styles.toggleText,
                viewMode === "list" && styles.toggleTextActive,
              ]}
            >
              履歴
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#FFB3BA"
          />
        }
        contentContainerStyle={styles.scrollContent}
      >
        {records.length === 0 ? (
          <EmptyState
            icon={<Feather name="edit-3" size={48} color="#ccc" />}
            title="まだ記録がありません"
            message="お散歩やごはんを記録すると、ここに表示されます"
          />
        ) : viewMode === "stats" ? (
          <>
            <StatsSummary records={records} />
            <WeeklyDistanceChart records={records} />
            <AppetiteTrend records={records} />
          </>
        ) : (
          records.map((dayRecord) => (
            <Card key={dayRecord.date} style={styles.dayCard}>
              <View style={styles.dayHeader}>
                <Text style={styles.dayDate}>{formatDate(dayRecord.date)}</Text>
                {isToday(dayRecord.date) && (
                  <LinearGradient
                    colors={["#C5A3FF", "#B8A3FF"]}
                    style={styles.todayBadge}
                  >
                    <Text style={styles.todayBadgeText}>今日</Text>
                  </LinearGradient>
                )}
              </View>

              {/* 日のサマリー */}
              <View style={styles.daySummaryRow}>
                <View style={styles.daySummaryItem}>
                  <MaterialCommunityIcons
                    name="dog-side"
                    size={14}
                    color="#FFB3BA"
                  />
                  <Text style={styles.daySummaryValue}>
                    {dayRecord.walks.length}回
                  </Text>
                </View>
                <View style={styles.daySummaryItem}>
                  <Ionicons name="location" size={14} color="#FFB3BA" />
                  <Text style={styles.daySummaryValue}>
                    {formatDistance(
                      dayRecord.walks.reduce((s, w) => s + w.distance, 0)
                    )}
                  </Text>
                </View>
                <View style={styles.daySummaryItem}>
                  <MaterialCommunityIcons
                    name="food-drumstick"
                    size={14}
                    color="#FFB3BA"
                  />
                  <Text style={styles.daySummaryValue}>
                    {dayRecord.meals.length}回
                  </Text>
                </View>
              </View>

              {/* 散歩 */}
              {dayRecord.walks.length > 0 && (
                <View style={styles.recordsSection}>
                  {dayRecord.walks.map(renderWalkItem)}
                </View>
              )}

              {/* 食事 */}
              {dayRecord.meals.length > 0 && (
                <View style={styles.recordsSection}>
                  {dayRecord.meals.map(renderMealItem)}
                </View>
              )}
            </Card>
          ))
        )}

        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  title: {
    ...theme.typography.h2,
    fontSize: 28,
    fontWeight: "900",
    color: theme.colors.text,
  },
  viewToggle: {
    flexDirection: "row",
    backgroundColor: theme.colors.surface,
    borderRadius: 24,
    padding: 6,
    ...theme.shadows.md,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.5)",
  },
  toggleButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  toggleButtonActive: {
    backgroundColor: theme.colors.primary,
    ...theme.shadows.puffy,
  },
  toggleText: {
    fontSize: 14,
    fontWeight: "800",
    color: theme.colors.textLight,
  },
  toggleTextActive: {
    color: "#fff",
  },
  scrollContent: {
    paddingHorizontal: 24,
    flexGrow: 1,
  },
  statsSummary: {
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 16,
  },
  statBox: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: 28,
    padding: 20,
    alignItems: "center",
    ...theme.shadows.md,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.5)",
    position: "relative",
  },
  statIconBox: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  statValue: {
    fontSize: 22,
    fontWeight: "900",
    color: theme.colors.text,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: theme.colors.textLight,
    marginTop: 4,
  },
  chartCard: {
    padding: 24,
    marginBottom: 24,
  },
  chartTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 10,
  },
  statIconSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: theme.colors.text,
  },
  chart: {
    flexDirection: "row",
    height: 160,
    alignItems: "flex-end",
    justifyContent: "space-around",
    paddingHorizontal: 4,
  },
  chartColumn: {
    alignItems: "center",
    flex: 1,
  },
  chartBarWrapper: {
    width: 30,
    height: 100,
    backgroundColor: "#F8F8F8",
    borderRadius: 15,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  chartBarFill: {
    width: "100%",
    borderRadius: 15,
    minHeight: 10,
    position: "relative",
  },
  puffyHighlightBar: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 15,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  chartValue: {
    fontSize: 11,
    color: theme.colors.textLight,
    marginTop: 8,
    fontWeight: "700",
  },
  chartValueToday: {
    color: theme.colors.primary,
  },
  chartDayLabel: {
    fontSize: 12,
    color: theme.colors.textLight,
    marginTop: 4,
    fontWeight: "800",
  },
  chartDayToday: {
    color: theme.colors.primary,
  },
  chartUnit: {
    fontSize: 11,
    color: theme.colors.textLight,
    textAlign: "right",
    marginTop: 12,
    fontWeight: "600",
  },
  trendCard: {
    padding: 24,
    marginBottom: 24,
  },
  trendRow: {
    flexDirection: "row",
    gap: 20,
    paddingVertical: 10,
  },
  trendItem: {
    alignItems: "center",
    minWidth: 60,
  },
  trendDate: {
    fontSize: 12,
    fontWeight: "700",
    color: theme.colors.textLight,
    marginTop: 8,
  },
  dayCard: {
    padding: 20,
    marginBottom: 20,
  },
  dayHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  dayDate: {
    fontSize: 18,
    fontWeight: "900",
    color: theme.colors.text,
  },
  todayBadge: {
    marginLeft: 10,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    ...theme.shadows.puffy,
  },
  todayBadgeText: {
    fontSize: 12,
    color: "#fff",
    fontWeight: "900",
  },
  daySummaryRow: {
    flexDirection: "row",
    backgroundColor: "#F8F8F8",
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
  },
  daySummaryItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  daySummaryValue: {
    fontSize: 14,
    fontWeight: "800",
    color: theme.colors.text,
  },
  recordsSection: {
    marginTop: 10,
  },
  walkItem: {
    backgroundColor: "#FDFDFD",
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    ...theme.shadows.sm,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.02)",
  },
  walkItemRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  walkItemIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
    ...theme.shadows.puffy,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.4)",
  },
  walkItemInfo: {
    flex: 1,
  },
  walkItemTime: {
    fontSize: 15,
    fontWeight: "800",
    color: theme.colors.text,
  },
  walkItemStats: {
    flexDirection: "row",
    gap: 16,
    marginTop: 6,
  },
  walkStatItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  walkItemStat: {
    fontSize: 12,
    color: theme.colors.textLight,
    fontWeight: "700",
  },
  mapContainer: {
    marginTop: 16,
    borderRadius: 20,
    overflow: "hidden",
    ...theme.shadows.md,
  },
  miniMap: {
    height: 150,
  },
  mealItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FDFDFD",
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    ...theme.shadows.sm,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.02)",
  },
  mealItemIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
    ...theme.shadows.puffy,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.4)",
  },
  mealItemInfo: {
    flex: 1,
  },
  mealItemType: {
    fontSize: 15,
    fontWeight: "800",
    color: theme.colors.text,
  },
  mealItemTime: {
    fontSize: 12,
    color: theme.colors.textLight,
    marginTop: 2,
    fontWeight: "700",
  },
  mealItemAmount: {
    fontSize: 15,
    fontWeight: "900",
    color: theme.colors.primary,
    marginLeft: 12,
  },
  puffyHighlightSmall: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 24,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: "rgba(255, 255, 255, 0.5)",
  },
});
