import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, Text, View } from 'react-native';
import { Button, Field, Screen } from '../components/ui';
import { supabase } from '../lib/supabase';
import { useTheme } from '../theme/useTheme';

export default function Login() {
  const c = useTheme();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false); // false = asking for email, true = asking for the code
  const [busy, setBusy] = useState(false);

  const validEmail = /^\S+@\S+\.\S+$/.test(email.trim());

  const sendCode = async () => {
    setBusy(true);
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim().toLowerCase() });
    setBusy(false);
    if (error) Alert.alert('Δεν στάλθηκε', error.message);
    else setSent(true);
  };

  const verify = async () => {
    setBusy(true);
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim().toLowerCase(),
      token: code.trim(),
      type: 'email',
    });
    setBusy(false);
    if (error) Alert.alert('Λάθος κωδικός', 'Έλεγξε τον κωδικό ή ζήτα νέο.');
    else router.replace('/');
  };

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={{ flex: 1, justifyContent: 'center', gap: 20 }}>
          <Text style={{ color: c.text, fontSize: 32, fontWeight: '800' }}>
            {sent ? 'Δες το email σου' : 'Σύνδεση'}
          </Text>
          <Text style={{ color: c.muted, fontSize: 16, lineHeight: 23 }}>
            {sent
              ? `Στείλαμε έναν κωδικό στο ${email.trim()}. Γράψ' τον εδώ.`
              : 'Γράψε το email σου. Θα σου στείλουμε έναν κωδικό, χωρίς κωδικό πρόσβασης.'}
          </Text>

          {sent ? (
            <Field label="Κωδικός" big value={code} onChangeText={setCode}
              keyboardType="number-pad" maxLength={8} placeholder="000000" autoFocus />
          ) : (
            <Field label="Email" value={email} onChangeText={setEmail}
              keyboardType="email-address" autoCapitalize="none" autoComplete="email" placeholder="you@example.com" autoFocus />
          )}

          {sent && (
            <Pressable accessibilityRole="button" onPress={() => { setSent(false); setCode(''); }} style={{ paddingVertical: 8 }}>
              <Text style={{ color: c.accentText, fontSize: 15, fontWeight: '600' }}>Άλλο email ή νέος κωδικός</Text>
            </Pressable>
          )}
        </View>

        <View style={{ paddingBottom: 24 }}>
          {sent ? (
            <Button label={busy ? 'Έλεγχος…' : 'Σύνδεση'} onPress={verify} disabled={busy || code.trim().length < 6} />
          ) : (
            <Button label={busy ? 'Αποστολή…' : 'Στείλε μου κωδικό'} onPress={sendCode} disabled={busy || !validEmail} />
          )}
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}