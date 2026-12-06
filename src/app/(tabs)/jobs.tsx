import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Card, Pill, Screen } from '../../components/ui';
import { listJobs, type JobSummary } from '../../cloud/jobs';
import { money } from '../../lib/money';
import { useTheme } from '../../theme/useTheme';
import { useBusiness } from '../../lib/business';

const TABS = [
  { key: 'active', label: 'Ενεργά' },
  { key: 'done', label: 'Ολοκληρωμένα' },
  { key: 'all', label: 'Όλα' },
] as const;

export default function Jobs() {
  const c = useTheme();
  const { business } = useBusiness();
  const [tab, setTab] = useState<'active' | 'done' | 'all'>('active');
  const [jobs, setJobs] = useState<JobSummary[]>([]);

  // Runs every time the screen comes into view, so a new job shows up straight away.
  useFocusEffect(
  useCallback(() => {
    if (!business) return;
    listJobs(business.id, tab).then(setJobs).catch((e) => Alert.alert('Σφάλμα', String(e)));
  }, [business, tab]),
);

  const totalProfit = jobs.reduce((sum, j) => sum + (j.price_cents - j.cost_cents), 0);
  const losing = jobs.filter((j) => j.price_cents - j.cost_cents < 0).length;

  return (
    <Screen style={{ paddingHorizontal: 0 }}>
      {/* Title and + button */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20 }}>
        <Text style={{ color: c.text, fontSize: 26, fontWeight: '800' }}>Έργα</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Νέο έργο"
          onPress={() => router.push('/job/new')}
          style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ gap: 12, paddingHorizontal: 20, paddingVertical: 16 }}>
        {/* Total */}
        <View style={{ alignItems: 'center', gap: 6, marginBottom: 4 }}>
          <Text style={{ color: c.muted, fontSize: 14 }}>Αναμενόμενο κέρδος</Text>
          <Text style={{ color: totalProfit < 0 ? c.loss : c.text, fontSize: 36, fontWeight: '800' }}>
            {money(totalProfit)}
          </Text>
          {losing > 0 && (
            <Text style={{ color: c.loss, fontSize: 13, fontWeight: '600' }}>
              {losing} {losing === 1 ? 'έργο' : 'έργα'} με ζημιά
            </Text>
          )}
        </View>

        {/* Filter */}
        <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center' }}>
          {TABS.map((t) => (
            <Pill key={t.key} label={t.label} selected={tab === t.key} onPress={() => setTab(t.key)} />
          ))}
        </View>

        {/* Empty list */}
        {jobs.length === 0 && (
          <Card style={{ alignItems: 'center', gap: 6, paddingVertical: 28 }}>
            <Text style={{ color: c.text, fontSize: 16, fontWeight: '600' }}>
              {tab === 'done' ? 'Κανένα ολοκληρωμένο έργο' : 'Κανένα έργο ακόμα'}
            </Text>
            <Text style={{ color: c.muted, fontSize: 14 }}>Πάτα το + για να βάλεις το πρώτο.</Text>
          </Card>
        )}

        {/* The jobs */}
        {jobs.map((j) => {
          const profit = j.price_cents - j.cost_cents;
          const loss = profit < 0;
          const pct = j.price_cents > 0 ? Math.min(100, (j.cost_cents / j.price_cents) * 100) : 0;
          return (
            <Pressable key={j.id} accessibilityRole="button"
              onPress={() => router.push({ pathname: '/job/[id]', params: { id: String(j.id) } })}>
             <Card style={{ gap: 10 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
                <Text style={{ color: c.text, fontSize: 15, fontWeight: '600', flex: 1 }} numberOfLines={1}>
                  {j.name}
                </Text>
                <Text style={{ color: loss ? c.loss : c.profit, fontSize: 15, fontWeight: '800' }}>
                  {money(profit, { sign: true })}
                </Text>
              </View>
              <View style={{ height: 6, borderRadius: 3, backgroundColor: c.cardHigh, overflow: 'hidden' }}>
                <View style={{ height: 6, width: `${pct}%`, backgroundColor: loss ? c.loss : c.accent }} />
              </View>
              <Text style={{ color: c.muted, fontSize: 12 }}>
                Έξοδα {money(j.cost_cents)} · Συμφωνία {money(j.price_cents)}
                {j.location ? ` · ${j.location}` : ''}
              </Text>
            </Card>
            </Pressable>
          );
        })}
      </ScrollView>
    </Screen>
  );
}