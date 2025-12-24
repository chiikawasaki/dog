require("dotenv").config();

module.exports = {
  expo: {
    name: "わんさんぽ",
    slug: "wansanpo",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "light",
    newArchEnabled: true,
    scheme: "wansanpo",
    splash: {
      image: "./assets/splash-icon.png",
      resizeMode: "contain",
      backgroundColor: "#f8f9ff",
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.wansanpo.app",
      buildNumber: "1",
      infoPlist: {
        NSLocationWhenInUseUsageDescription:
          "お散歩のルートを記録するために位置情報を使用します",
        NSLocationAlwaysAndWhenInUseUsageDescription:
          "お散歩中もルートを記録し続けるために位置情報を使用します",
        NSLocationAlwaysUsageDescription:
          "お散歩中もルートを記録し続けるために位置情報を使用します",
        NSCameraUsageDescription: "ごはんの写真を撮影するためにカメラを使用します",
        NSPhotoLibraryUsageDescription:
          "ごはんの写真を選択するためにフォトライブラリにアクセスします",
        UIBackgroundModes: ["location"],
      },
      config: {
        usesNonExemptEncryption: false,
      },
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#f8f9ff",
      },
      edgeToEdgeEnabled: true,
      predictiveBackGestureEnabled: false,
      package: "com.wansanpo.app",
      versionCode: 1,
      permissions: [
        "android.permission.ACCESS_COARSE_LOCATION",
        "android.permission.ACCESS_FINE_LOCATION",
        "android.permission.ACCESS_BACKGROUND_LOCATION",
        "android.permission.CAMERA",
        "android.permission.READ_EXTERNAL_STORAGE",
        "android.permission.WRITE_EXTERNAL_STORAGE",
        "android.permission.FOREGROUND_SERVICE",
        "android.permission.FOREGROUND_SERVICE_LOCATION",
        "android.permission.RECORD_AUDIO",
      ],
    },
    web: {
      favicon: "./assets/favicon.png",
    },
    plugins: [
      [
        "expo-location",
        {
          locationAlwaysAndWhenInUsePermission:
            "お散歩中もルートを記録し続けるために位置情報を使用します",
          locationAlwaysPermission:
            "お散歩中もルートを記録し続けるために位置情報を使用します",
          locationWhenInUsePermission:
            "お散歩のルートを記録するために位置情報を使用します",
          isAndroidBackgroundLocationEnabled: true,
          isAndroidForegroundServiceEnabled: true,
        },
      ],
      [
        "expo-image-picker",
        {
          photosPermission:
            "ごはんの写真を選択するためにフォトライブラリにアクセスします",
          cameraPermission: "ごはんの写真を撮影するためにカメラを使用します",
        },
      ],
    ],
    extra: {
      eas: {
        projectId: "84cf87e0-912f-4b65-8e26-de5a095f3408",
      },
      supabaseUrl: process.env.SUPABASE_URL,
      supabaseAnonKey: process.env.SUPABASE_ANON_KEY,
    },
    owner: "chiikawasaki",
  },
};

