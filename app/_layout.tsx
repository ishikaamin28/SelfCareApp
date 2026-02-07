import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Start from login */}

      <Stack.Screen name="auth/login" />

      {/* Tabs (dashboard etc.) */}
      <Stack.Screen name="(tabs)" />

      {/* Register page */}
      <Stack.Screen name="auth/register" />
    </Stack>
  );
}
