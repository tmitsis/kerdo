import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { DB_NAME, migrate } from '../db/schema';
import { useTheme } from '../theme/useTheme';

export default function RootLayout() {
  const c = useTheme();
  return (
    <SQLiteProvider databaseName={DB_NAME} onInit={migrate}>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="job/new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="worker/new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="job/[id]" />
        <Stack.Screen name="payment/new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="intro" options={{ animation: 'fade' }} />
      </Stack>
    </SQLiteProvider>
  );
}