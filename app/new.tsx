import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { BottomTabs, Chip, Field, PrimaryButton, Stepper } from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, spacing, type, useResponsive } from '@/lib/theme';
import { EVENT_TYPES, todayIso, type EventType } from '@/lib/types';

export default function NewEventScreen() {
  const { createEvent } = useApp();
  const router = useRouter();
  const r = useResponsive();
  const [name, setName] = useState('');
  const [kind, setKind] = useState<EventType>('birthday');
  const [date, setDate] = useState(todayIso());
  const [guests, setGuests] = useState(12);
  const [budget, setBudget] = useState(300);
  const [error, setError] = useState('');
  const onCreate = () => {
    if (!name.trim()) { setError('Give the gathering a name first.'); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date.trim())) { setError('Use a date like 2026-12-24.'); return; }
    createEvent({ name, type: kind, date: date.trim(), guestTarget: guests, budget });
    router.replace('/plan');
  };
  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: r.pad, maxWidth: r.contentMaxWidth }]}>
        <Text style={styles.kicker}>NEW EVENT</Text>
        <Text style={[r.display, styles.headline]}>What are we celebrating?</Text>
        <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
          <Field label="Event name" value={name} onChangeText={setName} placeholder="e.g. Maya's Birthday Dinner" autoCapitalize="words" />
          <Text style={styles.label}>Type</Text>
          <View style={styles.chipRow}>{EVENT_TYPES.map((t) => <Chip key={t.id} label={t.label} selected={kind === t.id} onPress={() => setKind(t.id)} />)}</View>
          <Field label="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} placeholder="2026-12-24" />
          <Stepper label="guests" value={guests} onChange={setGuests} min={1} max={200} />
          <Stepper label="budget total ($)" value={budget} onChange={setBudget} min={0} max={100000} step={10} format={(v) => `$${v}`} />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <PrimaryButton label="Create event" onPress={onCreate} />
        </View>
      </ScrollView>
      <BottomTabs current="/" />
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.ground },
  content: { alignSelf: 'center', width: '100%', paddingTop: 28, paddingBottom: 32 },
  kicker: { ...type.label, color: palette.goldDeep, marginBottom: 8 },
  headline: { color: palette.plum },
  label: { ...type.label, color: palette.inkLight, textTransform: 'uppercase' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap' },
  error: { ...type.bodyStrong, color: palette.error },
});
