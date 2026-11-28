import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { Button, Field, Pill, Screen } from '../../components/ui';
import { addExpense, CATEGORIES } from '../../db/expenses';
import { listJobs, type JobSummary } from '../../db/jobs';
import { money, parseMoney, today } from '../../lib/money';
import { keepPhoto, pickPhoto, takePhoto } from '../../lib/receipts';
import { useTheme } from '../../theme/useTheme';

export default function Expenses() {
  const c = useTheme();
  const db = useSQLiteContext();
  const [jobs, setJobs] = useState<JobSummary[]>([]);
  const [photo, setPhoto] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [supplier, setSupplier] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [jobId, setJobId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  useFocusEffect(
    useCallback(() => {
      listJobs(db, 'active').then((j) => {
        setJobs(j);
        // Keep the job you had chosen; otherwise take the first.
        setJobId((cur) => (cur !== null && j.some((x) => x.id === cur) ? cur : (j[0]?.id ?? null)));
      });
    }, [db]),
  );

  const snap = async () => {
    const r = await takePhoto();
    if (r === 'denied') {
      Alert.alert('Χωρίς κάμερα', 'Δεν δόθηκε άδεια για την κάμερα. Θέλεις να διαλέξεις από τη συλλογή;', [
        { text: 'Άκυρο', style: 'cancel' },
        { text: 'Συλλογή', onPress: async () => setPhoto((await pickPhoto()) ?? photo) },
      ]);
    } else if (r) {
      setPhoto(r);
    }
  };

  const cents = parseMoney(amount);

  const save = async () => {
    if (!cents) return;
    setBusy(true);
    try {
      const kept = photo ? await keepPhoto(photo) : null;
      await addExpense(db, { date: today(), jobId, cents, category, supplier: supplier.trim(), photoUri: kept });
      const jobName = jobs.find((j) => j.id === jobId)?.name ?? 'Γενικά έξοδα';
      Alert.alert('Αποθηκεύτηκε', `${money(cents)} · ${jobName}`);
      // Clear the form for the next one.
      setPhoto(null);
      setAmount('');
      setSupplier('');
    } catch (e) {
      Alert.alert('Δεν αποθηκεύτηκε', String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen style={{ paddingHorizontal: 0 }}>
      <View style={{ paddingHorizontal: 20 }}>
        <Text style={{ color: c.text, fontSize: 26, fontWeight: '800' }}>Νέο έξοδο</Text>
        <Text style={{ color: c.muted, fontSize: 13 }}>Για μετρητά και αγορές χωρίς τιμολόγιο</Text>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }} keyboardShouldPersistTaps="handled">
          {/* Receipt photo */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={photo ? 'Νέα φωτογραφία' : 'Φωτογραφία απόδειξης'}
            onPress={snap}
            style={{ height: 160, borderRadius: 24, backgroundColor: c.card, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            {photo ? (
              <Image source={{ uri: photo }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
            ) : (
              <>
                <Ionicons name="camera-outline" size={36} color={c.accentText} />
                <Text style={{ color: c.text, fontSize: 16, fontWeight: '600' }}>Φωτογράφισε την απόδειξη</Text>
                <Text style={{ color: c.muted, fontSize: 13 }}>προαιρετικό</Text>
              </>
            )}
          </Pressable>

          <Field label="Ποσό (€)" big value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0,00" />
          <Field label="Από πού (προαιρετικό)" value={supplier} onChangeText={setSupplier} placeholder="π.χ. Δομικά Υλικά" />

          <Text style={{ color: c.text, fontSize: 15, fontWeight: '700' }}>Κατηγορία</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {CATEGORIES.map((cat) => (
              <Pill key={cat} label={cat} selected={cat === category} onPress={() => setCategory(cat)} />
            ))}
          </View>

          <Text style={{ color: c.text, fontSize: 15, fontWeight: '700' }}>Σε ποιο έργο;</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {jobs.map((j) => (
              <Pill key={j.id} label={j.name} selected={j.id === jobId} onPress={() => setJobId(j.id)} />
            ))}
            <Pill label="Γενικά έξοδα" selected={jobId === null} onPress={() => setJobId(null)} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={{ paddingHorizontal: 20, paddingBottom: 24 }}>
        <Button label={busy ? 'Αποθήκευση…' : 'Αποθήκευση εξόδου'} onPress={save} disabled={!cents || busy} />
      </View>
    </Screen>
  );
}