import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Field, Header, Pill, Screen } from '../../components/ui';
import { addWorker } from '../../db/crew';
import { parseMoney } from '../../lib/money';
import { useTheme } from '../../theme/useTheme';

const ROLES = ['Μάστορας', 'Τεχνίτης', 'Βοηθός', 'Ηλεκτρολόγος', 'Υδραυλικός'];

export default function NewWorker() {
  const c = useTheme();
  const db = useSQLiteContext();
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [rate, setRate] = useState('');
  const rateCents = parseMoney(rate);
  const canSave = name.trim() !== '' && rateCents !== null && rateCents > 0;

  const save = async () => {
    if (!canSave) return;
    await addWorker(db, name.trim(), role, rateCents!);
    router.back();
  };

  return (
    <Screen style={{ gap: 16 }}>
      <Header title="Νέος εργάτης" />
      <Field label="Ονοματεπώνυμο" value={name} onChangeText={setName} autoFocus />
      <Text style={{ color: c.muted, fontSize: 13 }}>Ειδικότητα</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {ROLES.map((r) => (
          <Pill key={r} label={r} selected={r === role} onPress={() => setRole(r === role ? '' : r)} />
        ))}
      </View>
      <Field label="Μεροκάματο (€)" big value={rate} onChangeText={setRate} keyboardType="decimal-pad" placeholder="0" />
      <View style={{ flex: 1 }} />
      <View style={{ paddingBottom: 24 }}>
        <Button label="Προσθήκη" onPress={save} disabled={!canSave} />
      </View>
    </Screen>
  );
}