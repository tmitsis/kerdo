import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Button, Card, Pill, Screen } from '../../components/ui';
import { attendanceOn, listWorkers, saveAttendance, type Worker } from '../../db/crew';
import { listJobs, type JobSummary } from '../../db/jobs';
import { money, today } from '../../lib/money';
import { useTheme } from '../../theme/useTheme';

export default function Crew() {
  const c = useTheme();
  const db = useSQLiteContext();
  const date = today();
  const [jobs, setJobs] = useState<JobSummary[]>([]);
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [saved, setSaved] = useState<Map<number, number>>(new Map()); // what's already saved today
  const [jobId, setJobId] = useState<number | null>(null);
  const [picked, setPicked] = useState<Set<number>>(new Set());       // what's ticked now

  /** Show the ticks of a site based on what's saved */
  const showJob = (id: number | null, map: Map<number, number>) => {
    setJobId(id);
    setPicked(new Set([...map].filter(([, j]) => j === id).map(([w]) => w)));
  };

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [j, w, a] = await Promise.all([listJobs(db, 'active'), listWorkers(db), attendanceOn(db, date)]);
        setJobs(j);
        setWorkers(w);
        setSaved(a);
        showJob(jobId && j.some((x) => x.id === jobId) ? jobId : (j[0]?.id ?? null), a);
      })();
    }, [db, date]),
  );

  const toggle = (id: number) => {
    const next = new Set(picked);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setPicked(next);
  };

  const cost = workers.filter((w) => picked.has(w.id)).reduce((sum, w) => sum + w.rate_cents, 0);
  const jobName = (id?: number) => jobs.find((j) => j.id === id)?.name ?? 'άλλο έργο';

  const save = async () => {
    if (jobId == null) return;
    const chosen = workers.filter((w) => picked.has(w.id));
    const moving = chosen.filter((w) => saved.has(w.id) && saved.get(w.id) !== jobId);
    const doSave = async () => {
      await saveAttendance(db, date, jobId, chosen);
      const a = await attendanceOn(db, date);
      setSaved(a);
      Alert.alert('Αποθηκεύτηκε', `${chosen.length} άτομα · ${money(cost)}`);
    };
    if (moving.length > 0) {
      Alert.alert('Μεταφορά', `${moving.map((w) => w.name).join(', ')}: ήδη δηλωμένος σε άλλο έργο σήμερα. Να μεταφερθεί εδώ;`, [
        { text: 'Άκυρο', style: 'cancel' },
        { text: 'Μεταφορά', onPress: doSave },
      ]);
    } else {
      await doSave();
    }
  };

  if (jobs.length === 0) {
    return (
      <Screen style={{ justifyContent: 'center', gap: 16 }}>
        <Text style={{ color: c.text, fontSize: 22, fontWeight: '800', textAlign: 'center' }}>Πρώτα ένα έργο</Text>
        <Text style={{ color: c.muted, fontSize: 15, textAlign: 'center' }}>Οι παρουσίες γράφονται σε έργο.</Text>
        <Button label="+ Νέο έργο" onPress={() => router.push('/job/new')} />
      </Screen>
    );
  }

  return (
    <Screen style={{ paddingHorizontal: 0 }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24, gap: 16 }}>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <Text style={{ color: c.muted, fontSize: 14 }}>Κόστος εργασίας σήμερα</Text>
          <Text style={{ color: c.text, fontSize: 40, fontWeight: '800' }}>{money(cost)}</Text>
          <Text style={{ color: c.accentText, fontSize: 13, fontWeight: '600' }}>
            {picked.size} {picked.size === 1 ? 'παρών' : 'παρόντες'} από {workers.length}
          </Text>
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
          {jobs.map((j) => (
            <Pill key={j.id} label={j.name} selected={j.id === jobId} onPress={() => showJob(j.id, saved)} />
          ))}
        </View>

        <Card style={{ paddingVertical: 6, paddingHorizontal: 0 }}>
          {workers.map((w) => {
            const on = picked.has(w.id);
            const elsewhere = !on && saved.has(w.id) && saved.get(w.id) !== jobId;
            return (
              <Pressable key={w.id} accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => toggle(w.id)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10 }}>
                <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: c.cardHigh, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: c.text, fontWeight: '700' }}>{w.name.split(' ').map((s) => s[0]).join('').slice(0, 2)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: c.text, fontSize: 16, fontWeight: '600' }}>{w.name}</Text>
                  <Text style={{ color: c.muted, fontSize: 13 }}>
                    {elsewhere ? `Σήμερα: ${jobName(saved.get(w.id))}` : `${w.role ? w.role + ' · ' : ''}${money(w.rate_cents)}/ημέρα`}
                  </Text>
                </View>
                <View style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 2,
                  borderColor: on ? c.accent : c.muted, backgroundColor: on ? c.accent : 'transparent',
                  alignItems: 'center', justifyContent: 'center' }}>
                  {on && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
                </View>
              </Pressable>
            );
          })}
          <Pressable accessibilityRole="button" onPress={() => router.push('/worker/new')}
            style={{ margin: 12, height: 44, borderRadius: 14, borderWidth: 1, borderStyle: 'dashed', borderColor: c.muted, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: c.muted, fontSize: 15, fontWeight: '600' }}>+ Προσθήκη εργάτη</Text>
          </Pressable>
        </Card>
      </ScrollView>

      <View style={{ paddingHorizontal: 20, paddingBottom: 24 }}>
        <Button label="Αποθήκευση παρουσιών" onPress={save} disabled={workers.length === 0} />
      </View>
    </Screen>
  );
}