import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { StepRail } from '@/components/steps';
import { BottomTabs, BouncingDots, DemoBadge, GhostButton, GlassCard, LiveBadge, PrimaryButton } from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, spacing, type, useResponsive } from '@/lib/theme';
import { money, PHASES, readiness } from '@/lib/types';

export default function PlanScreen() {
  const { activeEvent, applyPlan } = useApp();
  const router = useRouter();
  const r = useResponsive();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  if (!activeEvent) {
    return (
      <View style={styles.screen}>
        <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: r.pad }]}>
          <Text style={[r.display, styles.headline]}>No event yet</Text>
          <Text style={type.body}>Create an event first, then generate its plan here.</Text>
          <View style={{ marginTop: spacing.md }}><PrimaryButton label="New event" onPress={() => router.push('/new')} /></View>
        </ScrollView>
        <BottomTabs current="/plan" />
      </View>
    );
  }
  const ev = activeEvent;
  const perHead = ev.guestTarget > 0 ? ev.budget / ev.guestTarget : 0;
  const onGenerate = async () => {
    setBusy(true); setNote('');
    const source = await applyPlan(ev.id);
    setBusy(false);
    setNote(source === 'live' ? 'Live plan ready — see Tasks, Guests and Budget.' : 'Demo plan ready — see Tasks, Guests and Budget.');
  };

  const body = (
    <View style={{ gap: spacing.md, flex: 1 }}>
      <Text style={[r.display, styles.headline]}>{ev.name}</Text>
      <View style={styles.badgeRow}>{ev.planSource === 'live' ? <LiveBadge /> : <DemoBadge />}<Text style={styles.meta}>{readiness(ev)}% ready</Text></View>
      <GlassCard>
        <Text style={type.subtitle}>Overview</Text>
        <Text style={styles.meta}>{ev.date} · {ev.guestTarget} guests · Budget {money(ev.budget)} · {money(perHead)} per head</Text>
      </GlassCard>
      {busy ? <BouncingDots /> : <PrimaryButton label={ev.tasks.length ? 'Regenerate plan' : 'Generate my plan'} onPress={onGenerate} />}
      {note ? <Text style={styles.note}>{note}</Text> : null}
      {ev.menu.length > 0 ? (
        <GlassCard>
          <Text style={type.subtitle}>Menu ideas</Text>
          {ev.menu.map((m) => <Text key={m} style={styles.item}>• {m}</Text>)}
        </GlassCard>
      ) : null}
      {ev.shopping.length > 0 ? (
        <GlassCard>
          <Text style={type.subtitle}>Shopping list</Text>
          {ev.shopping.map((g) => (
            <View key={g.category} style={{ marginTop: 8 }}>
              <Text style={type.bodyStrong}>{g.category}</Text>
              {g.items.map((i) => <Text key={i} style={styles.item}>• {i}</Text>)}
            </View>
          ))}
        </GlassCard>
      ) : null}
      {ev.tasks.length > 0 ? (
        <GlassCard>
          <Text style={type.subtitle}>Timeline preview</Text>
          {PHASES.map((p) => (
            <Text key={p} style={styles.item}>{p}: {ev.tasks.filter((t) => t.phase === p).length} tasks</Text>
          ))}
          <View style={{ marginTop: 10 }}><GhostButton label="Open Tasks" onPress={() => router.push('/tasks')} /></View>
        </GlassCard>
      ) : null}
    </View>
  );

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: r.pad, maxWidth: r.contentMaxWidth }]}>
        {r.twoPane ? (
          <View style={styles.twoPane}><StepRail current={1} vertical /><View style={{ flex: 1 }}>{body}</View></View>
        ) : (<View><StepRail current={1} />{body}</View>)}
      </ScrollView>
      <BottomTabs current="/plan" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.ground },
  content: { alignSelf: 'center', width: '100%', paddingTop: 28, paddingBottom: 32 },
  headline: { color: palette.plum },
  meta: { ...type.body, color: palette.inkLight, marginTop: 4 },
  item: { ...type.body, color: palette.body, marginTop: 4 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  note: { ...type.bodyStrong, color: palette.plum },
  twoPane: { flexDirection: 'row', alignItems: 'flex-start' },
});
