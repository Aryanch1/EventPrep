import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { StepRail } from '@/components/steps';
import { BottomTabs, GlassCard, PrimaryButton, ProgressPill } from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, spacing, type, useResponsive } from '@/lib/theme';
import { PHASES } from '@/lib/types';

export default function TasksScreen() {
  const { activeEvent, toggleTask } = useApp();
  const router = useRouter();
  const r = useResponsive();
  if (!activeEvent) {
    return (<View style={styles.screen}><ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: r.pad }]}><Text style={[r.display, styles.headline]}>No event yet</Text><View style={{ marginTop: spacing.md }}><PrimaryButton label="New event" onPress={() => router.push('/new')} /></View></ScrollView><BottomTabs current="/plan" /></View>);
  }
  const ev = activeEvent;
  const done = ev.tasks.filter((t) => t.done).length;
  const body = (
    <View style={{ gap: spacing.md, flex: 1 }}>
      <Text style={[r.display, styles.headline]}>Tasks</Text>
      <ProgressPill done={done} total={ev.tasks.length} />
      {ev.tasks.length === 0 ? (
        <GlassCard><Text style={type.body}>No plan yet. Generate one on the Plan step and the phased checklist will appear here.</Text><View style={{ marginTop: 10 }}><PrimaryButton label="Go to Plan" onPress={() => router.push('/plan')} /></View></GlassCard>
      ) : PHASES.map((phase) => {
        const items = ev.tasks.filter((t) => t.phase === phase);
        if (items.length === 0) return null;
        return (
          <GlassCard key={phase}>
            <Text style={type.subtitle}>{phase}</Text>
            {items.map((t) => (
              <Pressable key={t.id} onPress={() => toggleTask(ev.id, t.id)} accessibilityRole="checkbox" accessibilityState={{ checked: t.done }} style={styles.taskRow}>
                <View style={[styles.box, t.done ? styles.boxOn : styles.boxOff]}><Text style={styles.boxText}>{t.done ? '✓' : ''}</Text></View>
                <Text style={[styles.taskText, t.done ? styles.taskDone : null]}>{t.title}</Text>
              </Pressable>
            ))}
          </GlassCard>
        );
      })}
    </View>
  );
  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: r.pad, maxWidth: r.contentMaxWidth }]}>
        {r.twoPane ? (<View style={styles.twoPane}><StepRail current={3} vertical /><View style={{ flex: 1 }}>{body}</View></View>) : (<View><StepRail current={3} />{body}</View>)}
      </ScrollView>
      <BottomTabs current="/plan" />
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.ground },
  content: { alignSelf: 'center', width: '100%', paddingTop: 28, paddingBottom: 32 },
  headline: { color: palette.plum },
  twoPane: { flexDirection: 'row', alignItems: 'flex-start' },
  taskRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44, marginTop: 6 },
  box: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  boxOn: { backgroundColor: palette.plum, borderColor: palette.plum },
  boxOff: { backgroundColor: palette.surface, borderColor: palette.line },
  boxText: { color: '#FFFFFF', fontWeight: '800' },
  taskText: { ...type.body, flex: 1, color: palette.ink },
  taskDone: { textDecorationLine: 'line-through', color: palette.inkLight },
});
