import type { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "Zmili",
  slug: "zmili",
  version: "0.1.0",
  scheme: "zmili",
  orientation: "portrait",
  userInterfaceStyle: "dark",
  newArchEnabled: true,
  ios: {
    supportsTablet: true,
    bundleIdentifier: "online.irahal.zmili",
  },
  android: {
    package: "online.irahal.zmili",
    edgeToEdgeEnabled: true,
  },
  plugins: [
    "expo-router",
    ["expo-secure-store", { configureAndroidBackup: true }],
  ],
};
export default config;
