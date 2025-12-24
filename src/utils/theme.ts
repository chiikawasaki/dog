// モダンで可愛い「ピンク」系統に統一したテーマ
export const theme = {
  colors: {
    // 厳選されたピンク系統
    primary: "#FFB5C5", // メインのパステルピンク
    primaryLight: "#FFE4E9", // 背景に近い淡いピンク
    primaryDark: "#FF8DA1", // 濃いめのアクセントピンク（ボタンや強調用）
    accent: "#FFB5C5", // 系統を揃えるためメインと同じ

    // 基本色
    background: "#F4F2F2", // 清潔感のある白
    surface: "#FFFFFF",
    card: "#FDFDFD",

    // テキスト
    text: "#3C2929", // 落ち着いたグレージュ寄りのブラウン（ピンクと相性が良い）
    textLight: "#A89F91",
    textOnPrimary: "#FFFFFF",

    // ステータス（ピンクの系統を壊さない範囲で調整）
    success: "#FFB5C5", // 系統を揃えるためピンク
    warning: "#FFB5C5",
    error: "#FF8DA1",

    // ボーダーと影
    border: "#FDFDFD",
    shadow: "rgba(255, 181, 197, 0.2)",
    clayShadow: "rgba(0, 0, 0, 0.08)",
    clayHighlight: "rgba(255, 255, 255, 0.9)",
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },

  borderRadius: {
    sm: 12,
    md: 20,
    lg: 32,
    xl: 40,
    round: 9999,
  },

  typography: {
    h1: {
      fontSize: 32,
      fontWeight: "800" as const,
      letterSpacing: -0.5,
      color: "#4A4A4A",
    },
    h2: {
      fontSize: 24,
      fontWeight: "700" as const,
      letterSpacing: -0.3,
      color: "#4A4A4A",
    },
    h3: {
      fontSize: 20,
      fontWeight: "700" as const,
      color: "#4A4A4A",
    },
    body: {
      fontSize: 16,
      fontWeight: "500" as const,
      color: "#4A4A4A",
    },
    caption: {
      fontSize: 14,
      fontWeight: "500" as const,
      color: "#9B9B9B",
    },
    small: {
      fontSize: 12,
      fontWeight: "600" as const,
      color: "#9B9B9B",
    },
  },

  shadows: {
    // クレイモーフィズム用の柔らかく深い影
    sm: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    },
    md: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.08,
      shadowRadius: 16,
      elevation: 4,
    },
    lg: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.12,
      shadowRadius: 24,
      elevation: 8,
    },
    // ぷっくり感を出すためのボタン用影
    puffy: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.1,
      shadowRadius: 10,
      elevation: 5,
    },
  },
};

export type Theme = typeof theme;
