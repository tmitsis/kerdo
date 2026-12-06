import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Field, Header, Screen } from '../../components/ui';
import { addPayment } from '../../cloud/jobs';
import { useBusiness } from '../../lib/business';
import { parseMoney, today } from '../../lib/money';

export default function NewPayment() {
  const { business } = useBusiness();
  const { jobId } = useLocalSearchParams<{ jobId: string }>();
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const cents = parseMoney(amount);

  const save = async () => {
    if (!cents || !business) return;
    await addPayment(business.id, jobId, cents, note.trim(), today());
    router.back();
  };

  return (
    <Screen style={{ gap: 16 }}>
      <Header title="Νέα είσπραξη" subtitle="Χρήματα που σου έδωσε ο πελάτης" />
      <Field label="Ποσό (€)" big value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0" autoFocus />
      <Field label="Σημείωση (προαιρετικό)" value={note} onChangeText={setNote} placeholder="π.χ. 2η δόση" />
      <View style={{ flex: 1 }} />
      <View style={{ paddingBottom: 24 }}>
        <Button label="Αποθήκευση είσπραξης" kind="profit" onPress={save} disabled={!cents} />
      </View>
    </Screen>
  );
}