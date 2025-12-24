// 位置情報の型
export interface Location {
  latitude: number;
  longitude: number;
  timestamp: number;
}

// 犬の情報の型
export interface DogProfile {
  id: string;
  name: string;
  breed?: string; // 犬種
  birthDate?: string; // 生年月日
  weight?: number; // 体重 (kg)
  gender?: "male" | "female";
  photoUri?: string;
  notes?: string; // その他メモ
  createdAt: string;
  updatedAt: string;
}

// 食欲評価の型（3段階）
export type AppetiteRating = 1 | 2 | 3; // 1: 食欲なし, 2: 普通, 3: よく食べた

// 散歩記録の型
export interface WalkRecord {
  id: string;
  date: string; // ISO形式
  startTime: string;
  endTime: string;
  duration: number; // 分
  distance: number; // メートル
  route: Location[]; // 歩いたルート
  memo?: string;
}

// 食事記録の型
export interface MealRecord {
  id: string;
  date: string;
  time: string;
  type: "breakfast" | "lunch" | "dinner" | "snack";
  amount?: number; // グラム（任意）
  appetiteRating: AppetiteRating; // 食欲評価（必須）
  memo?: string;
  photoUri?: string;
}

// 日別記録の型
export interface DailyRecord {
  date: string;
  walks: WalkRecord[];
  meals: MealRecord[];
}

// アプリの状態
export interface AppState {
  dailyRecords: DailyRecord[];
  isWalking: boolean;
  currentWalk: {
    startTime: string;
    route: Location[];
  } | null;
  dogProfile: DogProfile | null;
}
