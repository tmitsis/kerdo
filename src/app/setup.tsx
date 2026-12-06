import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Text, View } from 'react-native';
import { Button, Field, Screen } from '../components/ui';
import { getSetting } from '../db/settings';
import { createBusiness, useBusiness } from '../lib/business';
import { useTheme } from '../theme/useTheme';

export default function Setup() {
  const c = useTheme();
  const db = useSQLiteContext();
  const { refresh } = useBusiness();
  const [owner, setOwner] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getSetting(db, 'name').then((n) => {
      setOwner(n ?? '');
      if (n) setName(`Κατασκευές ${n}`);
    });
  }, [db]);

  const save = async () => {
    setBusy(true);
    try {
      await createBusiness(name.trim(), owner);
      await refresh();
      router.replace('/');
    } catch (e) {
      Alert.alert('Σφάλμα', String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={{ flex: 1, justifyContent: 'center', gap: 20 }}>
          <Text style={{ color: c.text, fontSize: 30, fontWeight: '800' }}>Η επιχείρησή σου</Text>
          <Text style={{ color: c.muted, fontSize: 16, lineHeight: 23 }}>
            Πώς λέγεται; Θα μπορείς αργότερα να προσκαλέσεις συνεργάτες σε αυτήν.
          </Text>
          <Field label="Όνομα επιχείρησης" value={name} onChangeText={setName} autoFocus />
        </View>
        <View style={{ paddingBottom: 24 }}>
          <Button label={busy ? 'Δημιουργία…' : 'Συνέχεια'} onPress={save} disabled={busy || name.trim() === ''} />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}