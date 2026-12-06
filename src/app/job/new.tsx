import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { Button, Field, Header, Pill, Screen } from '../../components/ui';
import { parseMoney, today } from '../../lib/money';
import { useTheme } from '../../theme/useTheme';
import { addJob } from '../../cloud/jobs';
import { useBusiness } from '../../lib/business';

const KINDS = ['Μπάνιο', 'Κουζίνα', 'Στέγη', 'Βάψιμο', 'Ανακαίνιση', 'Άλλο'];

export default function NewJob() {
  const c = useTheme();
  const { business } = useBusiness();
  const [kind, setKind] = useState(KINDS[0]);
  const [client, setClient] = useState('');
  const [location, setLocation] = useState('');
  const [price, setPrice] = useState('');
  const [advance, setAdvance] = useState('');

  const priceCents = parseMoney(price);
  const advanceCents = advance ? parseMoney(advance) : 0;
  const name = `${kind === 'Άλλο' ? 'Έργο' : kind}${client.trim() ? ' – ' + client.trim() : ''}`;
  const canSave = client.trim() !== '' && priceCents !== null && advanceCents !== null;

  const save = async () => {
    if (!canSave || !business) return;
    try {
      await addJob(business!.id, {
        name,
        client: client.trim(),
        location: location.trim(),
        priceCents: priceCents!,
        advanceCents: advanceCents!,
        date: today(),
      });
      router.back();
    } catch (e) {
      alert('Δεν αποθηκεύτηκε: ' + String(e));
    }
  };

  return (
    <Screen>
      <Header title="Νέο έργο" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ gap: 16, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
          <Text style={{ color: c.text, fontSize: 15, fontWeight: '700' }}>Τι δουλειά είναι;</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {KINDS.map((k) => (
              <Pill key={k} label={k} selected={k === kind} onPress={() => setKind(k)} />
            ))}
          </View>
          <Field label="Πελάτης" value={client} onChangeText={setClient} placeholder="π.χ. Παπαδόπουλος" />
          <Field label="Περιοχή" value={location} onChangeText={setLocation} placeholder="π.χ. Γλυφάδα" />
          <Field label="Συμφωνημένη τιμή (€)" big value={price} onChangeText={setPrice} keyboardType="decimal-pad" placeholder="0" />
          <Field label="Προκαταβολή (€, προαιρετικό)" value={advance} onChangeText={setAdvance} keyboardType="decimal-pad" placeholder="0" />
        </ScrollView>
      </KeyboardAvoidingView>
      <View style={{ gap: 8, paddingBottom: 24 }}>
        <Text style={{ color: c.muted, fontSize: 13, textAlign: 'center' }}>
          Θα ονομαστεί: <Text style={{ color: c.text, fontWeight: '700' }}>{name}</Text>
        </Text>
        <Button label="Δημιουργία έργου" onPress={save} disabled={!canSave} />
      </View>
    </Screen>
  );
}