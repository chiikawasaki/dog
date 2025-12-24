import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";

const SUPABASE_URL =
  Constants.expoConfig?.extra?.supabaseUrl ||
  process.env.SUPABASE_URL ||
  "https://bpqasshrqkvxmsqanvru.supabase.co";
const SUPABASE_ANON_KEY =
  Constants.expoConfig?.extra?.supabaseAnonKey ||
  process.env.SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJwcWFzc2hycWt2eG1zcWFudnJ1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU4MTMzMzMsImV4cCI6MjA4MTM4OTMzM30.7CB9cbIHphoq7peCzJn262NXFMc1tP7PaAi5LDkYxUE";

const SESSION_KEY = "@supabase_session";

interface Session {
  access_token: string;
  refresh_token: string;
  user: User;
  expires_at?: number;
}

interface User {
  id: string;
  email?: string;
  is_anonymous?: boolean;
}

// セッションを保存
const saveSession = async (session: Session) => {
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
};

// セッションを取得
const getSession = async (): Promise<Session | null> => {
  const data = await AsyncStorage.getItem(SESSION_KEY);
  return data ? JSON.parse(data) : null;
};

// セッションを削除
const clearSession = async () => {
  await AsyncStorage.removeItem(SESSION_KEY);
};

// APIリクエストのヘッダー
const getHeaders = (accessToken?: string) => ({
  "Content-Type": "application/json",
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${accessToken || SUPABASE_ANON_KEY}`,
});

// 匿名サインイン
export const signInAnonymously = async (): Promise<{
  session: Session | null;
  error: Error | null;
}> => {
  try {
    // Supabase Auth APIで匿名サインイン
    const response = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_ANON_KEY,
      },
      body: JSON.stringify({
        // 空のデータで匿名ユーザーを作成
        data: {},
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Sign in response error:", data);
      throw new Error(
        data.error_description ||
          data.msg ||
          data.message ||
          "Anonymous sign in failed"
      );
    }

    // ユーザーが作成された場合
    if (data.access_token) {
      const session: Session = {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        user: data.user,
        expires_at: data.expires_at,
      };
      await saveSession(session);
      return { session, error: null };
    }

    // メール確認が必要な場合（匿名認証が無効の可能性）
    if (data.id && !data.access_token) {
      console.log(
        "User created but no session - anonymous auth may be disabled"
      );
      // ユーザーIDだけでも保存
      const session: Session = {
        access_token: SUPABASE_ANON_KEY,
        refresh_token: "",
        user: { id: data.id, is_anonymous: true },
      };
      await saveSession(session);
      return { session, error: null };
    }

    throw new Error("Unexpected response format");
  } catch (error) {
    console.error("Sign in error:", error);
    return { session: null, error: error as Error };
  }
};

// 現在のセッションを取得
export const getCurrentSession = async (): Promise<Session | null> => {
  return getSession();
};

// 現在のユーザーを取得
export const getCurrentUser = async (): Promise<User | null> => {
  const session = await getSession();
  return session?.user || null;
};

// トークンをリフレッシュ
export const refreshSession = async (): Promise<{
  session: Session | null;
  error: Error | null;
}> => {
  try {
    const currentSession = await getSession();
    if (!currentSession?.refresh_token) {
      throw new Error("No refresh token");
    }

    const response = await fetch(
      `${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`,
      {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          refresh_token: currentSession.refresh_token,
        }),
      }
    );

    if (!response.ok) {
      throw new Error("Token refresh failed");
    }

    const data = await response.json();
    const session: Session = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      user: data.user,
      expires_at: data.expires_at,
    };

    await saveSession(session);
    return { session, error: null };
  } catch (error) {
    return { session: null, error: error as Error };
  }
};

// データベースクエリ
export const supabaseQuery = async <T>(
  table: string,
  options: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    body?: any;
    filters?: string;
    select?: string;
    order?: string;
    limit?: number;
  } = {},
  retryCount: number = 0
): Promise<{ data: T | null; error: Error | null }> => {
  try {
    const session = await getSession();
    const accessToken = session?.access_token;

    let url = `${SUPABASE_URL}/rest/v1/${table}`;
    const params = new URLSearchParams();

    if (options.select) {
      params.append("select", options.select);
    }
    if (options.filters) {
      url += `?${options.filters}`;
      if (options.select) {
        url += `&select=${options.select}`;
      }
    } else if (options.select) {
      url += `?select=${options.select}`;
    }
    if (options.order) {
      url += url.includes("?")
        ? `&order=${options.order}`
        : `?order=${options.order}`;
    }
    if (options.limit) {
      url += url.includes("?")
        ? `&limit=${options.limit}`
        : `?limit=${options.limit}`;
    }

    const headers: any = getHeaders(accessToken);
    if (options.method === "POST" || options.method === "PATCH") {
      headers["Prefer"] = "return=representation";
    }

    const response = await fetch(url, {
      method: options.method || "GET",
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    // JWT期限切れエラー（401）を検出した場合、トークンをリフレッシュして再試行
    if (response.status === 401 && retryCount === 0) {
      console.log("JWT expired, attempting to refresh token...");
      
      // トークンをリフレッシュ
      const { session: refreshedSession, error: refreshError } = await refreshSession();
      
      if (refreshError || !refreshedSession) {
        // リフレッシュに失敗した場合、匿名サインインを再試行
        console.log("Token refresh failed, attempting anonymous sign in...");
        const { session: newSession, error: signInError } = await signInAnonymously();
        
        if (signInError || !newSession) {
          console.error("Failed to re-authenticate:", signInError);
          return { data: null, error: new Error("Authentication failed") };
        }
        
        // 新しいセッションで再試行
        return supabaseQuery(table, options, retryCount + 1);
      }
      
      // リフレッシュ成功、再試行
      return supabaseQuery(table, options, retryCount + 1);
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage = errorData.message || errorData.error_description || "Query failed";
      
      // JWT関連のエラーメッセージをチェック
      if (errorMessage.includes("JWT") || errorMessage.includes("expired") || errorMessage.includes("token")) {
        if (retryCount === 0) {
          console.log("JWT error detected, attempting to refresh token...");
          const { session: refreshedSession, error: refreshError } = await refreshSession();
          
          if (refreshError || !refreshedSession) {
            console.log("Token refresh failed, attempting anonymous sign in...");
            const { session: newSession, error: signInError } = await signInAnonymously();
            
            if (signInError || !newSession) {
              console.error("Failed to re-authenticate:", signInError);
              return { data: null, error: new Error("Authentication failed") };
            }
            
            return supabaseQuery(table, options, retryCount + 1);
          }
          
          return supabaseQuery(table, options, retryCount + 1);
        }
      }
      
      throw new Error(errorMessage);
    }

    const data = await response.json();
    return { data, error: null };
  } catch (error) {
    return { data: null, error: error as Error };
  }
};

// サインアウト
export const signOut = async () => {
  await clearSession();
};

export { Session, User };
