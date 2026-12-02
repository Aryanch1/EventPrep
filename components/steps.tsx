import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { palette, radii, useResponsive } from '@/lib/theme';

export const STEPS = [
  { n: 1, label: 'Plan', route: '/plan' },
  { n: 2, label: 'Guests', route: '/guests' },
  { n: 3, label: 'Tasks', route: '/tasks' },
  { n: 4, label: 'Budget', route: '/budget' },
] as const;

/**
 * The Plan flow step rail. On phones it renders as a top step-progress
 * header; at 840dp and up the parent screens place it as a slim left
 * rail (vertical=true). Numbered steps, plum for done/current, gold
 * ring for the current step.
 */
export function StepRail({ current, vertical = false }: { current: number; vertical?: boolean }) {
  const router = useRouter();
  const r = useResponsive();
  const vert = vertical || r.twoPane;
  return (
    <View style={vert ? styles.railV : styles.railH}>
      {STEPS.map((s) => {
        const active = s.n === current;
        const done = s.n < current;
        return (
          <Pressable
            key={s.n}
            onPress={() => router.replace(s.route as never)}
            accessibilityRole="button"
            style={vert ? styles.stepV : styles.stepH}
          >
            <View style={[styles.dot, active ? styles.dotActive : done ? styles.dotDone : styles.dotIdle]}>
              <Text style={[styles.dotText, active || done ? styles.dotTextOn : styles.dotTextOff]}>{s.n}</Text>
            </View>
            <Text style={[styles.label, active ? styles.labelActive : styles.labelIdle]}>{s.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  railH: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  railV: { flexDirection: 'column', gap: 18, paddingRight: 18 },
  stepH: { alignItems: 'center', gap: 6, minWidth: 64, minHeight: 44, justifyContent: 'center' },
  stepV: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  dot: { width: 34, height: 34, borderRadius: radii.pill, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  dotActive: { backgroundColor: palette.plum, borderColor: palette.gold },
  dotDone: { backgroundColor: palette.plum, borderColor: palette.plum },
  dotIdle: { backgroundColor: palette.surface, borderColor: palette.line },
  dotText: { fontSize: 14, fontWeight: '800' },
  dotTextOn: { color: '#FFFFFF' },
  dotTextOff: { color: palette.inkLight },
  label: { fontSize: 12, fontWeight: '700', letterSpacing: 0.6 },
  labelActive: { color: palette.plum },
  labelIdle: { color: palette.inkLight },
});
