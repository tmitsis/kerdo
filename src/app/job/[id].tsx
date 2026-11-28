import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Button, Card, Header, Screen } from '../../components/ui';
import { getJob, jobBreakdown, jobMoves, setJobStatus, type JobSummary, type Move } from '../../db/jobs';
import { money } from '../../lib/money';
import { useTheme } from '../../theme/useTheme';

export default function JobScreen() {
  const c = useTheme();
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id: string }>();
  const jobId = Number(id);
  const [job, setJob] = useState<(JobSummary & { client: string }) | null>(null);
  const [parts, setParts] = useState<{ label: string; cents: number }[]>([]);
  const [moves, setMoves] = useState<Move[]>([]);

  const load = useCallback(async () => {
    const [j, p, m] = await Promise.all([getJob(db, jobId), jobBreakdown(db, jobId), jobMoves(db, jobId)]);
    setJob(j);
    setParts(p);
    setMoves(m);
  }, [db, jobId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (!job) return <Screen>{null}</Screen>;

  const profit = job.price_cents - job.cost_cents;
  const owed = Math.max(0, job.price_cents - job.paid_cents);
  const segColors = [c.accent, c.text, c.muted, c.cardHigh];
  const done = job.status === 'done';

  const toggleDone = () =>
    Alert.alert(done ? 'Ξανά ενεργό;' : 'Ολοκλήρωση έργου;', done ? '' : 'Δεν θα εμφανίζεται στις παρουσίες και στα έξοδα.', [
      { text: 'Άκυρο', style: 'cancel' },
      { text: 'Ναι', onPress: async () => { await setJobStatus(db, jobId, done ? 'active' : 'done'); load(); } },
    ]);

  return (
    <Screen style={{ paddingHorizontal: 0 }}>
      <View style={{ paddingHorizontal: 20 }}>
        <Header title={job.name} subtitle={[job.location, done ? 'Ολοκληρώθηκε' : null].filter(Boolean).join(' · ')} />
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, gap: 14 }}>
        {/* Profit */}
        <View style={{ alignItems: 'center', gap: 6 }}>
          <Text style={{ color: c.muted, fontSize: 14 }}>{done ? 'Κέρδος έργου' : 'Αναμενόμενο κέρδος'}</Text>
          <Text style={{ color: profit < 0 ? c.loss : c.profit, fontSize: 42, fontWeight: '800' }}>{money(profit, { sign: true })}</Text>
          <Text style={{ color: c.muted, fontSize: 13 }}>
            Συμφωνία {money(job.price_cents)} · Έξοδα {money(job.cost_cents)}
          </Text>
        </View>

        {/* Received / Owed */}
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Card style={{ flex: 1, gap: 4 }}>
            <Text style={{ color: c.muted, fontSize: 13 }}>Εισπράχθηκαν</Text>
            <Text style={{ color: c.text, fontSize: 22, fontWeight: '800' }}>{money(job.paid_cents)}</Text>
          </Card>
          <Card style={{ flex: 1, gap: 4, backgroundColor: c.accent }}>
            <Text style={{ color: '#FFEDD5', fontSize: 13 }}>Σου χρωστάει</Text>
            <Text style={{ color: '#FFFFFF', fontSize: 22, fontWeight: '800' }}>{money(owed)}</Text>
          </Card>
        </View>

        {/* Breakdown */}
        {parts.length > 0 && (
          <Card style={{ gap: 10 }}>
            <View style={{ height: 10, borderRadius: 5, flexDirection: 'row', overflow: 'hidden', backgroundColor: c.cardHigh, gap: 2 }}>
              {parts.map((p, i) => (
                <View key={p.label} style={{ flex: p.cents, backgroundColor: segColors[i % segColors.length] }} />
              ))}
            </View>
            {parts.map((p, i) => (
              <View key={p.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: segColors[i % segColors.length] }} />
                <Text style={{ color: c.text, fontSize: 14, flex: 1 }}>{p.label}</Text>
                <Text style={{ color: c.text, fontSize: 14, fontWeight: '700' }}>{money(p.cents)}</Text>
              </View>
            ))}
          </Card>
        )}

        {/* Entries */}
        <Text style={{ color: c.text, fontSize: 18, fontWeight: '700' }}>Κινήσεις</Text>
        <Card style={{ paddingVertical: 4 }}>
          {moves.length === 0 ? (
            <Text style={{ color: c.muted, fontSize: 14, paddingVertical: 12 }}>Καμία κίνηση ακόμα.</Text>
          ) : (
            moves.map((m) => {
              const plus = m.cents > 0;
              const [, mo, d] = m.date.split('-');
              return (
                <View key={m.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 }}>
                  <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: c.cardHigh, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ color: c.text, fontSize: 15, fontWeight: '800' }}>{d}</Text>
                    <Text style={{ color: c.muted, fontSize: 10 }}>/{mo}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: c.text, fontSize: 14, fontWeight: '600' }} numberOfLines={1}>{m.title}</Text>
                    <Text style={{ color: c.muted, fontSize: 12 }}>{m.detail}</Text>
                  </View>
                  <Text style={{ color: plus ? c.profit : c.loss, fontSize: 14, fontWeight: '700' }}>{money(m.cents, { sign: true })}</Text>
                </View>
              );
            })
          )}
        </Card>

        <Pressable accessibilityRole="button" onPress={toggleDone} style={{ alignItems: 'center', paddingVertical: 12 }}>
          <Text style={{ color: c.muted, fontSize: 15, fontWeight: '600' }}>
            {done ? 'Σήμανση ως ενεργό' : 'Σήμανση ως ολοκληρωμένο'}
          </Text>
        </Pressable>
      </ScrollView>

      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingBottom: 24 }}>
        <View style={{ flex: 1 }}>
          <Button label="+ Έξοδο" kind="secondary" onPress={() => router.navigate('/expenses')} />
        </View>
        <View style={{ flex: 1 }}>
          <Button label="+ Είσπραξη" kind="profit"
            onPress={() => router.push({ pathname: '/payment/new', params: { jobId: String(jobId) } })} />
        </View>
      </View>
    </Screen>
  );
}