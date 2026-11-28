import { Text, View } from 'react-native';
import { useTheme } from '../theme/useTheme';

export function Placeholder({ title }: { title: string }) {
  const c = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center', gap: 8 }}>
      <Text style={{ color: c.text, fontSize: 28, fontWeight: '800' }}>{title}</Text>
      <Text style={{ color: c.muted, fontSize: 15 }}>Έρχεται σύντομα</Text>
    </View>
  );
}