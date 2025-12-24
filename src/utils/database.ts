import { supabaseQuery, getCurrentUser } from "../lib/supabase";
import { WalkRecord, MealRecord, DailyRecord, DogProfile } from "../types";
import AsyncStorage from "@react-native-async-storage/async-storage";

const DOG_PROFILE_KEY = "@dog_profile";

// ユーザーIDを取得
const getUserId = async (): Promise<string | null> => {
  const user = await getCurrentUser();
  return user?.id ?? null;
};

// ============ 散歩記録 ============

// 散歩記録を追加
export const addWalkRecord = async (
  walk: Omit<WalkRecord, "id">
): Promise<WalkRecord | null> => {
  const userId = await getUserId();
  if (!userId) return null;

  const { data, error } = await supabaseQuery<any[]>("walks", {
    method: "POST",
    body: {
      user_id: userId,
      start_time: walk.startTime,
      end_time: walk.endTime,
      duration: walk.duration,
      distance: walk.distance,
      route: walk.route,
      memo: walk.memo,
    },
  });

  if (error || !data || data.length === 0) {
    console.error("Error adding walk:", error);
    return null;
  }

  const record = data[0];
  return {
    id: record.id,
    date: record.start_time,
    startTime: record.start_time,
    endTime: record.end_time,
    duration: record.duration,
    distance: record.distance,
    route: record.route || [],
    memo: record.memo,
  };
};

// 今日の散歩記録を取得
export const getTodayWalks = async (): Promise<WalkRecord[]> => {
  const userId = await getUserId();
  if (!userId) return [];

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const filters = `user_id=eq.${userId}&start_time=gte.${today.toISOString()}&start_time=lt.${tomorrow.toISOString()}`;

  const { data, error } = await supabaseQuery<any[]>("walks", {
    filters,
    order: "start_time.desc",
  });

  if (error || !data) {
    console.error("Error fetching walks:", error);
    return [];
  }

  return data.map((walk) => ({
    id: walk.id,
    date: walk.start_time,
    startTime: walk.start_time,
    endTime: walk.end_time,
    duration: walk.duration,
    distance: walk.distance,
    route: walk.route || [],
    memo: walk.memo,
  }));
};

// ============ 食事記録 ============

// 食事記録を追加
export const addMealRecord = async (
  meal: Omit<MealRecord, "id">
): Promise<MealRecord | null> => {
  const userId = await getUserId();
  if (!userId) return null;

  const { data, error } = await supabaseQuery<any[]>("meals", {
    method: "POST",
    body: {
      user_id: userId,
      meal_type: meal.type,
      amount: meal.amount || null,
      appetite_rating: meal.appetiteRating,
      memo: meal.memo,
      photo_url: meal.photoUri,
      recorded_at: meal.time,
    },
  });

  if (error || !data || data.length === 0) {
    console.error("Error adding meal:", error);
    return null;
  }

  const record = data[0];
  return {
    id: record.id,
    date: record.recorded_at,
    time: record.recorded_at,
    type: record.meal_type,
    amount: record.amount,
    appetiteRating: record.appetite_rating,
    memo: record.memo,
    photoUri: record.photo_url,
  };
};

// 今日の食事記録を取得
export const getTodayMeals = async (): Promise<MealRecord[]> => {
  const userId = await getUserId();
  if (!userId) return [];

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const filters = `user_id=eq.${userId}&recorded_at=gte.${today.toISOString()}&recorded_at=lt.${tomorrow.toISOString()}`;

  const { data, error } = await supabaseQuery<any[]>("meals", {
    filters,
    order: "recorded_at.desc",
  });

  if (error || !data) {
    console.error("Error fetching meals:", error);
    return [];
  }

  return data.map((meal) => ({
    id: meal.id,
    date: meal.recorded_at,
    time: meal.recorded_at,
    type: meal.meal_type,
    amount: meal.amount,
    appetiteRating: meal.appetite_rating || 2,
    memo: meal.memo,
    photoUri: meal.photo_url,
  }));
};

// ============ 今日の記録 ============

// 今日の記録を取得
export const getTodayRecord = async (): Promise<DailyRecord> => {
  const today = new Date().toISOString().split("T")[0];
  const walks = await getTodayWalks();
  const meals = await getTodayMeals();

  return {
    date: today,
    walks,
    meals,
  };
};

// ============ 履歴 ============

// すべての記録を取得（日付でグループ化）
export const getAllRecords = async (): Promise<DailyRecord[]> => {
  const userId = await getUserId();
  if (!userId) return [];

  // 散歩記録を取得
  const { data: walksData, error: walksError } = await supabaseQuery<any[]>(
    "walks",
    {
      filters: `user_id=eq.${userId}`,
      order: "start_time.desc",
    }
  );

  // 食事記録を取得
  const { data: mealsData, error: mealsError } = await supabaseQuery<any[]>(
    "meals",
    {
      filters: `user_id=eq.${userId}`,
      order: "recorded_at.desc",
    }
  );

  if (walksError || mealsError) {
    console.error("Error fetching records:", walksError || mealsError);
    return [];
  }

  // 日付でグループ化
  const recordsMap = new Map<string, DailyRecord>();

  // 散歩を追加
  (walksData || []).forEach((walk) => {
    const date = walk.start_time.split("T")[0];
    if (!recordsMap.has(date)) {
      recordsMap.set(date, { date, walks: [], meals: [] });
    }
    recordsMap.get(date)!.walks.push({
      id: walk.id,
      date: walk.start_time,
      startTime: walk.start_time,
      endTime: walk.end_time,
      duration: walk.duration,
      distance: walk.distance,
      route: walk.route || [],
      memo: walk.memo,
    });
  });

  // 食事を追加
  (mealsData || []).forEach((meal) => {
    const date = meal.recorded_at.split("T")[0];
    if (!recordsMap.has(date)) {
      recordsMap.set(date, { date, walks: [], meals: [] });
    }
    recordsMap.get(date)!.meals.push({
      id: meal.id,
      date: meal.recorded_at,
      time: meal.recorded_at,
      type: meal.meal_type,
      amount: meal.amount,
      appetiteRating: meal.appetite_rating || 2,
      memo: meal.memo,
      photoUri: meal.photo_url,
    });
  });

  // 日付でソート（新しい順）
  return Array.from(recordsMap.values()).sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
};

// ============ 犬のプロフィール ============

// 犬のプロフィールを取得
export const getDogProfile = async (): Promise<DogProfile | null> => {
  try {
    const data = await AsyncStorage.getItem(DOG_PROFILE_KEY);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error("Error getting dog profile:", error);
    return null;
  }
};

// 犬のプロフィールを保存
export const saveDogProfile = async (
  profile: Partial<DogProfile>
): Promise<DogProfile> => {
  try {
    const existingProfile = await getDogProfile();
    const now = new Date().toISOString();

    const newProfile: DogProfile = {
      id: existingProfile?.id || generateId(),
      name: profile.name || "",
      breed: profile.breed,
      birthDate: profile.birthDate,
      weight: profile.weight,
      gender: profile.gender,
      photoUri: profile.photoUri,
      notes: profile.notes,
      createdAt: existingProfile?.createdAt || now,
      updatedAt: now,
    };

    await AsyncStorage.setItem(DOG_PROFILE_KEY, JSON.stringify(newProfile));
    return newProfile;
  } catch (error) {
    console.error("Error saving dog profile:", error);
    throw error;
  }
};

// ============ ユーティリティ ============

// ユニークIDを生成（フォールバック用）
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
