import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Card, Pill, Screen } from '../../components/ui';
import { useTheme } from '../../theme/useTheme';

export default function Home() {
  const c = useTheme();
  const [period, setPeriod] = useState('Μήνας');

  return (
    <Screen style={{ gap: 16 }}>
      <Text style={{ color: c.text, fontSize: 26, fontWeight: '800' }}>Kerdo</Text>

      <Card style={{ backgroundColor: c.accent, gap: 4 }}>
        <Text style={{ color: '#FFEDD5', fontSize: 14 }}>Καθαρό κέρδος</Text>
        <Text style={{ color: '#FFFFFF', fontSize: 38, fontWeight: '800' }}>€6.420</Text>
      </Card>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        {['Μήνας', '3 μήνες', 'Έτος'].map((p) => (
          <Pill key={p} label={p} selected={p === period} onPress={() => setPeriod(p)} />
        ))}
      </View>

      <Card>
        <Text style={{ color: c.text, fontSize: 16, fontWeight: '600' }}>Μπάνιο – Παπαδόπουλος</Text>
        <Text style={{ color: c.profit, fontSize: 22, fontWeight: '800', marginTop: 4 }}>+€2.200</Text>
      </Card>

      <Button label="Παρουσίες σήμερα" onPress={() => {}} />
      <Button label="Δευτερεύον κουμπί" kind="secondary" onPress={() => {}} />
    </Screen>
  );
}