import AsyncStorage from "@react-native-async-storage/async-storage";
import { DailyRecord, WalkRecord, MealRecord } from "../types";

const STORAGE_KEY = "@dog_walk_records";

// すべての記録を取得
export const getAllRecords = async (): Promise<DailyRecord[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error("Error reading records:", e);
    return [];
  }
};

// 記録を保存
export const saveAllRecords = async (records: DailyRecord[]): Promise<void> => {
  try {
    const jsonValue = JSON.stringify(records);
    await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
  } catch (e) {
    console.error("Error saving records:", e);
  }
};

// 今日の記録を取得
export const getTodayRecord = async (): Promise<DailyRecord> => {
  const today = new Date().toISOString().split("T")[0];
  const records = await getAllRecords();
  const todayRecord = records.find((r) => r.date === today);
  return todayRecord || { date: today, walks: [], meals: [] };
};

// 散歩記録を追加
export const addWalkRecord = async (walk: WalkRecord): Promise<void> => {
  const records = await getAllRecords();
  const date = walk.date.split("T")[0];
  const dayIndex = records.findIndex((r) => r.date === date);

  if (dayIndex >= 0) {
    records[dayIndex].walks.push(walk);
  } else {
    records.push({ date, walks: [walk], meals: [] });
  }

  // 日付でソート（新しい順）
  records.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  await saveAllRecords(records);
};

// 食事記録を追加
export const addMealRecord = async (meal: MealRecord): Promise<void> => {
  const records = await getAllRecords();
  const date = meal.date.split("T")[0];
  const dayIndex = records.findIndex((r) => r.date === date);

  if (dayIndex >= 0) {
    records[dayIndex].meals.push(meal);
  } else {
    records.push({ date, walks: [], meals: [meal] });
  }

  records.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  await saveAllRecords(records);
};

// ユニークIDを生成
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// 距離をフォーマット
export const formatDistance = (meters: number): string => {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(2)} km`;
  }
  return `${Math.round(meters)} m`;
};

// 時間をフォーマット
export const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  if (hours > 0) {
    return `${hours}時間${mins}分`;
  }
  return `${mins}分`;
};
