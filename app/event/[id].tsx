import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { BottomTabs, DemoBadge, GhostButton, GlassCard, LiveBadge, PrimaryButton } from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, spacing, type, useResponsive } from '@/lib/theme';
import { confirmedCount, daysUntil, EVENT_TYPES, money, readiness, spentTotal } from '@/lib/types';

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { eventById, setActiveId, deleteEvent } = useApp();
  const router = useRouter();
  const r = useResponsive();
  const ev = id ? eventById(id) : undefined;
  if (!ev) {
    return (<View style={styles.screen}><ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: r.pad }]}><Text style={[r.display, styles.headline]}>Event not found</Text><Text style={type.body}>This event may have been deleted. Head back to your events.</Text><View style={{ marginTop: spacing.md }}><PrimaryButton label="Back to events" onPress={() => router.replace('/')} /></View></ScrollView><BottomTabs current="/" /></View>);
  }
  const openStep = (route: string) => { setActiveId(ev.id); router.push(route as never); };
  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: r.pad, maxWidth: r.contentMaxWidth }]}>
        <View style={styles.badgeRow}>{ev.isDemo ? <DemoBadge /> : null}{ev.planSource === 'live' ? <LiveBadge /> : ev.planSource === 'demo' ? <DemoBadge /> : null}</View>
        <Text style={[r.display, styles.headline]}>{ev.name}</Text>
        <Text style={styles.meta}>{EVENT_TYPES.find((t) => t.id === ev.type)?.label} · {ev.date} · {daysUntil(ev.date)} days to go</Text>
        <View style={{ gap: spacing.md, marginTop: spacing.md }}>
          <GlassCard>
            <Text style={type.subtitle}>At a glance</Text>
            <Text style={styles.item}>{readiness(ev)}% ready · {ev.tasks.filter((t) => t.done).length} of {ev.tasks.length} tasks done</Text>
            <Text style={styles.item}>{confirmedCount(ev)} confirmed of {ev.guestTarget} target guests</Text>
            <Text style={styles.item}>{money(spentTotal(ev))} spent of {money(ev.budget)}</Text>
          </GlassCard>
          <PrimaryButton label="Plan" onPress={() => openStep('/plan')} />
          <PrimaryButton label="Guests" onPress={() => openStep('/guests')} />
          <PrimaryButton label="Tasks" onPress={() => openStep('/tasks')} />
          <PrimaryButton label="Budget" onPress={() => openStep('/budget')} />
          <GhostButton label="Delete this event" onPress={() => { deleteEvent(ev.id); router.replace('/'); }} />
        </View>
      </ScrollView>
      <BottomTabs current="/" />
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.ground },
  content: { alignSelf: 'center', width: '100%', paddingTop: 28, paddingBottom: 32 },
  headline: { color: palette.plum },
  meta: { ...type.body, color: palette.inkLight, marginTop: 4 },
  item: { ...type.body, color: palette.body, marginTop: 4 },
  badgeRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
});
