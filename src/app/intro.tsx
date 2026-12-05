import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, Text, View } from 'react-native';
import { Button, Field, Screen } from '../components/ui';
import { setSetting } from '../db/settings';
import { useTheme } from '../theme/useTheme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const STEPS: { title: string; body: string; icon: IconName }[] = [
  { title: 'Τσέκαρε ποιος δούλεψε', body: 'Δύο πατήματα το πρωί: ποιος ήταν σε ποιο εργοτάξιο. Τα μεροκάματα μετριούνται μόνα τους.', icon: 'people-outline' },
  { title: 'Φωτογράφισε την απόδειξη', body: 'Κάθε έξοδο πάει στο έργο που ανήκει, για να ξέρεις τι κόστισε πραγματικά.', icon: 'camera-outline' },
  { title: 'Δες το κέρδος κάθε έργου', body: 'Ξέρεις από πριν αν ένα έργο βγάζει ή χάνει λεφτά, όχι στο τέλος της χρονιάς.', icon: 'stats-chart-outline' },
];

export default function Intro() {
  const c = useTheme();
  const db = useSQLiteContext();
  // -1 = welcome, 0..2 = the 3 steps, 3 = name
  const [step, setStep] = useState(-1);
  const [name, setName] = useState('');

  const finish = async () => {
    await setSetting(db, 'name', name.trim());
    await setSetting(db, 'onboarded', '1');
    router.replace('/');
  };

  // 1. Welcome screen
  if (step === -1) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ξεκίνα"
        onPress={() => setStep(0)}
        style={{ flex: 1, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center', gap: 16 }}
      >
        <View style={{ width: 112, height: 112, borderRadius: 28, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="home" size={56} color={c.accent} />
        </View>
        <Text style={{ color: '#FFFFFF', fontSize: 44, fontWeight: '800' }}>Kerdo</Text>
        <Text style={{ color: '#FFEDD5', fontSize: 16 }}>Ξέρεις πόσα βγάζεις σε κάθε έργο.</Text>
        <Text style={{ color: '#FFEDD5', fontSize: 14, position: 'absolute', bottom: 60 }}>Πάτα για να ξεκινήσεις</Text>
      </Pressable>
    );
  }

  // 3. Name
  if (step === STEPS.length) {
    return (
      <Screen>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={{ flex: 1, justifyContent: 'center', gap: 20 }}>
            <Text style={{ color: c.text, fontSize: 30, fontWeight: '800' }}>Πώς σε λένε;</Text>
            <Text style={{ color: c.muted, fontSize: 16 }}>Για να σε χαιρετάμε στην αρχική.</Text>
            <Field label="Όνομα" value={name} onChangeText={setName} placeholder="π.χ. Γιώργος" autoFocus />
          </View>
          <View style={{ paddingBottom: 24 }}>
            <Button label="Ξεκίνα" onPress={finish} disabled={name.trim() === ''} />
          </View>
        </KeyboardAvoidingView>
      </Screen>
    );
  }

  // 2. The 3 steps
  const s = STEPS[step];
  return (
    <Screen>
      <View style={{ alignItems: 'flex-end' }}>
        <Pressable accessibilityRole="button" onPress={() => setStep(STEPS.length)} style={{ padding: 10 }}>
          <Text style={{ color: c.muted, fontSize: 15, fontWeight: '500' }}>Παράλειψη</Text>
        </Pressable>
      </View>

      <View style={{ flex: 1, justifyContent: 'center', gap: 32 }}>
        <View style={{ height: 280, borderRadius: 28, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 140, height: 140, borderRadius: 70, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={s.icon} size={64} color="#FFFFFF" />
          </View>
        </View>
        <View style={{ gap: 10 }}>
          <Text style={{ color: c.accentText, fontSize: 14, fontWeight: '600' }}>Βήμα {step + 1} από {STEPS.length}</Text>
          <Text style={{ color: c.text, fontSize: 30, fontWeight: '800' }}>{s.title}</Text>
          <Text style={{ color: c.muted, fontSize: 17, lineHeight: 25 }}>{s.body}</Text>
        </View>
      </View>

      <View style={{ gap: 20, paddingBottom: 24 }}>
        <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center' }}>
          {STEPS.map((_, i) => (
            <View key={i} style={{ height: 8, borderRadius: 4, width: i === step ? 28 : 8, backgroundColor: i === step ? c.accent : c.cardHigh }} />
          ))}
        </View>
        <Button label="Επόμενο" onPress={() => setStep(step + 1)} />
      </View>
    </Screen>
  );
}