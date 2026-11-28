import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { useTheme } from '../../theme/useTheme';
import type { ColorValue } from 'react-native';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export default function TabLayout() {
  const c = useTheme();

  const icon = (name: IconName) => ({ color, size }: { color: ColorValue; size: number }) => (
  <Ionicons name={name} color={String(color)} size={size} />
  );

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.accentText,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: { backgroundColor: c.card, borderTopColor: c.line, height: 76, paddingTop: 8 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Αρχική', tabBarIcon: icon('home-outline') }} />
      <Tabs.Screen name="jobs" options={{ title: 'Έργα', tabBarIcon: icon('briefcase-outline') }} />
      <Tabs.Screen name="crew" options={{ title: 'Συνεργείο', tabBarIcon: icon('people-outline') }} />
      <Tabs.Screen name="expenses" options={{ title: 'Έξοδα', tabBarIcon: icon('receipt-outline') }} />
      <Tabs.Screen name="profile" options={{ title: 'Προφίλ', tabBarIcon: icon('person-outline') }} />
    </Tabs>
  );
}