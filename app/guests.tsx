import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { StepRail } from '@/components/steps';
import { BottomTabs, Chip, Field, GlassCard, PrimaryButton } from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, spacing, type, useResponsive } from '@/lib/theme';
import { confirmedCount, RSVPS } from '@/lib/types';

export default function GuestsScreen() {
  const { activeEvent, addGuest, setRsvp, removeGuest } = useApp();
  const router = useRouter();
  const r = useResponsive();
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  if (!activeEvent) {
    return (<View style={styles.screen}><ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: r.pad }]}><Text style={[r.display, styles.headline]}>No event yet</Text><View style={{ marginTop: spacing.md }}><PrimaryButton label="New event" onPress={() => router.push('/new')} /></View></ScrollView><BottomTabs current="/guests" /></View>);
  }
  const ev = activeEvent;
  const onAdd = () => {
    if (!name.trim()) { setNote('Type a guest name first.'); return; }
    addGuest(ev.id, name); setName(''); setNote('Guest added — see the list above.');
  };
  const body = (
    <View style={{ gap: spacing.md, flex: 1 }}>
      <Text style={[r.display, styles.headline]}>Guests</Text>
      <Text style={styles.meta}>{confirmedCount(ev)} confirmed of {ev.guestTarget} target · {ev.guests.length} on the list</Text>
      {ev.guests.length === 0 ? <GlassCard><Text style={type.body}>No guests yet. Add the first name below.</Text></GlassCard> : ev.guests.map((g) => (
        <GlassCard key={g.id}>
          <Text style={type.subtitle}>{g.name}</Text>
          <View style={styles.chipRow}>{RSVPS.map((s) => <Chip key={s.id} label={s.label} selected={g.rsvp === s.id} onPress={() => setRsvp(ev.id, g.id, s.id)} />)}</View>
          <Text onPress={() => removeGuest(ev.id, g.id)} style={styles.remove}>Remove guest</Text>
        </GlassCard>
      ))}
      <GlassCard>
        <Text style={type.subtitle}>Add a guest</Text>
        <Field label="Guest name" value={name} onChangeText={setName} placeholder="e.g. Priya" autoCapitalize="words" />
        <PrimaryButton label="Add guest" onPress={onAdd} />
        {note ? <Text style={styles.note}>{note}</Text> : null}
      </GlassCard>
    </View>
  );
  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: r.pad, maxWidth: r.contentMaxWidth }]}>
        {r.twoPane ? (<View style={styles.twoPane}><StepRail current={2} vertical /><View style={{ flex: 1 }}>{body}</View></View>) : (<View><StepRail current={2} />{body}</View>)}
      </ScrollView>
      <BottomTabs current="/guests" />
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.ground },
  content: { alignSelf: 'center', width: '100%', paddingTop: 28, paddingBottom: 32 },
  headline: { color: palette.plum },
  meta: { ...type.body, color: palette.inkLight },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
  remove: { ...type.caption, color: palette.error, marginTop: 8 },
  note: { ...type.bodyStrong, color: palette.plum, marginTop: 10 },
  twoPane: { flexDirection: 'row', alignItems: 'flex-start' },
});
