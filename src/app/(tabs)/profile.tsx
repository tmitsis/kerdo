import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Button, Card, Screen } from '../../components/ui';
import { getSetting, resetAll } from '../../db/settings';
import { useTheme } from '../../theme/useTheme';
import { useAuth } from '../../lib/auth';
import { supabase } from '../../lib/supabase';
import { useBusiness } from '../../lib/business';

export default function Profile() {
  const c = useTheme();
  const db = useSQLiteContext();
  const [name, setName] = useState('');
  const { session } = useAuth();
  const { business } = useBusiness();
    

  useFocusEffect(
    useCallback(() => {
      getSetting(db, 'name').then((n) => setName(n ?? ''));
    }, [db]),
  );


  const confirmReset = () =>
    Alert.alert(
      'Διαγραφή όλων;',
      'Θα σβηστούν όλα τα έργα, οι εργάτες, οι παρουσίες, τα έξοδα και οι εισπράξεις. Δεν γίνεται αναίρεση.',
      [
        { text: 'Άκυρο', style: 'cancel' },
        {
          text: 'Διαγραφή',
          style: 'destructive',
          onPress: async () => {
            await resetAll(db);
            router.replace('/intro');
          },
        },
      ],
    );

  return (
    <Screen style={{ gap: 16 }}>
      <Text style={{ color: c.text, fontSize: 26, fontWeight: '800' }}>Προφίλ</Text>

      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#FFFFFF', fontSize: 22, fontWeight: '800' }}>{(name[0] ?? 'K').toUpperCase()}</Text>
        </View>
        <View>
          <Text style={{ color: c.text, fontSize: 18, fontWeight: '700' }}>{name}</Text>
          <Text style={{ color: c.muted, fontSize: 13 }}>{session?.user.email}</Text>
        </View>
      </Card>

      <Card style={{ gap: 8 }}>
        <Text style={{ color: c.muted, fontSize: 13 }}>Επιχείρηση</Text>
        {business ? (
            <>
            <Text style={{ color: c.text, fontSize: 18, fontWeight: '700' }}>{business.name}</Text>
            <Text style={{ color: c.muted, fontSize: 13 }}>
                Ρόλος: {business.role === 'owner' ? 'Ιδιοκτήτης' : business.role === 'foreman' ? 'Εργοδηγός' : 'Λογιστής'}
            </Text>
            </>
        ) : null}
      </Card>

      <View style={{ flex: 1 }} />

      <Button label="Αποσύνδεση" kind="secondary" onPress={() => supabase.auth.signOut()} />

      <Pressable
        accessibilityRole="button"
        onPress={confirmReset}
        style={{ height: 52, borderRadius: 26, borderWidth: 1, borderColor: c.loss, alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}
      >
        <Text style={{ color: c.loss, fontSize: 16, fontWeight: '600' }}>Καθαρισμός δεδομένων συσκευής</Text>
      </Pressable>
    </Screen>
  );
}