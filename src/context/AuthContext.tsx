import React, { createContext, useContext, useEffect, useState } from "react";
import {
  signInAnonymously,
  getCurrentSession,
  getCurrentUser,
  Session,
  User,
} from "../lib/supabase";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  isLoading: true,
  isAuthenticated: false,
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // 既存のセッションを確認
        const existingSession = await getCurrentSession();

        if (existingSession) {
          setSession(existingSession);
          setUser(existingSession.user);
        } else {
          // セッションがない場合、匿名認証を実行
          const { session: newSession, error } = await signInAnonymously();

          if (error) {
            console.error("Anonymous sign in error:", error);
          } else if (newSession) {
            setSession(newSession);
            setUser(newSession.user);
          }
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
