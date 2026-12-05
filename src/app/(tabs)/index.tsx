import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect, router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Card, Screen } from '../../components/ui';
import { labourByDay, periodTotals, recentMoves, type Recent } from '../../db/home';
import { DAYS_SHORT, greeting, isoDate, monthRange, MONTHS_ACC, MONTHS_GEN, thisWeek } from '../../lib/dates';
import { money } from '../../lib/money';
import { useTheme } from '../../theme/useTheme';
import { getSetting } from '../../db/settings';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export default function Home() {
  const c = useTheme();
  const db = useSQLiteContext();
  const [profit, setProfit] = useState(0);
  const [diff, setDiff] = useState(0);
  const [week, setWeek] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);
  const [selDay, setSelDay] = useState((new Date().getDay() + 6) % 7);
  const [recent, setRecent] = useState<Recent[]>([]);
  const [onboarded, setOnboarded] = useState<boolean | null>(null);
  const [name, setName] = useState('');

  const now = monthRange(0);
  const prev = monthRange(1);
  const days = thisWeek();
  const todayIdx = days.indexOf(isoDate());

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const ob = await getSetting(db, 'onboarded');
        setOnboarded(ob === '1');
        if (ob !== '1') return;
        setName((await getSetting(db, 'name')) ?? '');
        const [cur, last, w, r] = await Promise.all([
          periodTotals(db, now.from, now.to),
          periodTotals(db, prev.from, prev.to),
          labourByDay(db, days),
          recentMoves(db),
        ]);
        setProfit(cur.profit);
        setDiff(cur.profit - last.profit);
        setWeek(w);
        setRecent(r);
      })();
    }, [db, now.from, prev.from, days[0]]),
  );

  if (onboarded === null) return <Screen>{null}</Screen>;
  if (!onboarded) return <Redirect href="/intro" />;
  const max = Math.max(...week, 1);
  const weekTotal = week.reduce((a, b) => a + b, 0);

  const actions: { label: string; icon: IconName; onPress: () => void }[] = [
    { label: 'Παρουσίες', icon: 'checkmark', onPress: () => router.navigate('/crew') },
    { label: 'Έξοδο', icon: 'arrow-down', onPress: () => router.navigate('/expenses') },
    { label: 'Είσπραξη', icon: 'arrow-up', onPress: () => router.navigate('/jobs') },
    { label: 'Έργο', icon: 'add', onPress: () => router.push('/job/new') },
  ];

  return (
    <Screen style={{ paddingHorizontal: 0 }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, gap: 14 }}>
        {/* Greeting */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#FFFFFF', fontSize: 17, fontWeight: '700' }}>{(name[0] ?? 'K').toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: c.muted, fontSize: 13 }}>{greeting()},</Text>
            <Text style={{ color: c.text, fontSize: 17, fontWeight: '700' }}>{name}</Text>
          </View>
          <View style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: c.line, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="notifications-outline" size={20} color={c.text} />
          </View>
        </View>

        {/* Orange profit card */}
        <View style={{ backgroundColor: c.accent, borderRadius: 24, padding: 18, gap: 16, overflow: 'hidden' }}>
          <View style={{ position: 'absolute', right: -60, top: -70, width: 200, height: 200, borderRadius: 100, borderWidth: 18, borderColor: 'rgba(255,255,255,0.10)' }} />
          <View style={{ gap: 4 }}>
            <Text style={{ color: '#FFEDD5', fontSize: 14 }}>Καθαρό κέρδος {MONTHS_GEN[now.month]}</Text>
            <Text style={{ color: '#FFFFFF', fontSize: 38, fontWeight: '800' }}>{money(profit)}</Text>
            <Text style={{ color: '#FFEDD5', fontSize: 13 }}>
              <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>{money(diff, { sign: true })}</Text> από {MONTHS_ACC[prev.month]}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {actions.map((a) => (
              <Pressable key={a.label} accessibilityRole="button" onPress={a.onPress} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
                <View style={{ width: '100%', height: 52, borderRadius: 14, backgroundColor: c.accentDeep, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name={a.icon} size={20} color="#FFFFFF" />
                </View>
                <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '600' }}>{a.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Weekly chart */}
        <Card style={{ gap: 12 }}>
          <Text style={{ color: c.text, fontSize: 15, fontWeight: '600' }}>Μεροκάματα αυτή την εβδομάδα</Text>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <Text style={{ color: c.text, fontSize: 26, fontWeight: '800' }}>{money(week[selDay])}</Text>
            <Text style={{ color: c.muted, fontSize: 13 }}>σύνολο εβδομάδας {money(weekTotal)}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 96, gap: 8 }}>
            {week.map((v, i) => {
              const future = i > todayIdx;
              const sel = i === selDay;
              return (
                <Pressable key={i} accessibilityRole="button" accessibilityLabel={DAYS_SHORT[i]} onPress={() => setSelDay(i)}
                  style={{ flex: 1, height: 96, justifyContent: 'flex-end', alignItems: 'center', gap: 6 }}>
                  <View style={{ width: '100%', maxWidth: 28, borderRadius: 8,
                    height: future ? 8 : Math.max(8, (v / max) * 70),
                    backgroundColor: sel ? c.accentText : c.cardHigh }} />
                  <Text style={{ color: sel ? c.text : c.muted, fontSize: 11, fontWeight: '600' }}>{DAYS_SHORT[i]}</Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        {/* Recent entries */}
        <Card style={{ gap: 4 }}>
          <Text style={{ color: c.text, fontSize: 15, fontWeight: '600', marginBottom: 6 }}>Πρόσφατες κινήσεις</Text>
          {recent.length === 0 ? (
            <Text style={{ color: c.muted, fontSize: 14 }}>Τίποτα ακόμα. Τα έξοδα και οι εισπράξεις θα φαίνονται εδώ.</Text>
          ) : (
            recent.map((m) => {
              const plus = m.cents > 0;
              return (
                <View key={m.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 }}>
                  <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: c.cardHigh, alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={plus ? 'arrow-up' : 'arrow-down'} size={16} color={plus ? c.profit : c.accentText} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: c.text, fontSize: 14, fontWeight: '600' }} numberOfLines={1}>{m.title}</Text>
                    <Text style={{ color: c.muted, fontSize: 12 }} numberOfLines={1}>{m.detail}</Text>
                  </View>
                  <Text style={{ color: plus ? c.profit : c.loss, fontSize: 14, fontWeight: '700' }}>{money(m.cents, { sign: true })}</Text>
                </View>
              );
            })
          )}
        </Card>
      </ScrollView>
    </Screen>
  );
}