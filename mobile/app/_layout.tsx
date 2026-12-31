import { Stack } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { StatusBar } from "react-native";

WebBrowser.maybeCompleteAuthSession();

export default function RootLayout() {
  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#050812" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#050812" } }} />
    </>
  );
}
