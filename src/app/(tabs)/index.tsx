import { Text, View } from 'react-native';
import { useTheme } from '../../theme/useTheme';

export default function Home() {
  const c = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
      <Text style={{ color: c.text, fontSize: 40, fontWeight: '800' }}>Kerdo</Text>
      <Text style={{ color: c.muted, fontSize: 16 }}>Know your profit on every job</Text>
      <View style={{ backgroundColor: c.accent, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 16 }}>
        <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '600' }}>€ 6.420</Text>
      </View>
    </View>
  );
}