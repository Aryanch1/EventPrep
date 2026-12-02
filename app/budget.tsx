import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { StepRail } from '@/components/steps';
import { BottomTabs, Field, GlassCard, PrimaryButton } from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, spacing, type, useResponsive } from '@/lib/theme';
import { money, spentTotal } from '@/lib/types';

export default function BudgetScreen() {
  const { activeEvent, addExpense, removeExpense } = useApp();
  const router = useRouter();
  const r = useResponsive();
  const [item, setItem] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  if (!activeEvent) {
    return (<View style={styles.screen}><ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: r.pad }]}><Text style={[r.display, styles.headline]}>No event yet</Text><View style={{ marginTop: spacing.md }}><PrimaryButton label="New event" onPress={() => router.push('/new')} /></View></ScrollView><BottomTabs current="/plan" /></View>);
  }
  const ev = activeEvent;
  const spent = spentTotal(ev);
  const remaining = ev.budget - spent;
  const pct = ev.budget > 0 ? Math.max(0, Math.min(100, Math.round((spent / ev.budget) * 100))) : 0;
  const perHead = ev.guestTarget > 0 ? ev.budget / ev.guestTarget : 0;
  const onAdd = () => {
    const amt = Number(amount);
    if (!item.trim() || !Number.isFinite(amt) || amt <= 0) { setNote('Add an item and an amount above zero.'); return; }
    addExpense(ev.id, item, Math.round(amt * 100) / 100); setItem(''); setAmount(''); setNote('Added — the totals above are updated.');
  };
  const body = (
    <View style={{ gap: spacing.md, flex: 1 }}>
      <Text style={[r.display, styles.headline]}>Budget</Text>
      <GlassCard>
        <Text style={styles.big}>{money(spent)}</Text>
        <Text style={styles.meta}>spent of {money(ev.budget)} · {money(perHead)} per head · {money(remaining)} remaining</Text>
        <View style={styles.track}><View style={[styles.fill, { width: `${pct}%` }]} /></View>
        <Text style={styles.meta}>{pct}% of the budget used</Text>
      </GlassCard>
      {ev.expenses.length === 0 ? <GlassCard><Text style={type.body}>Nothing spent yet. Log the first purchase below.</Text></GlassCard> : ev.expenses.map((x) => (
        <GlassCard key={x.id}>
          <View style={styles.row}><Text style={type.subtitle}>{x.item}</Text><Text style={type.subtitle}>{money(x.amount)}</Text></View>
          <Text onPress={() => removeExpense(ev.id, x.id)} style={styles.remove}>Remove</Text>
        </GlassCard>
      ))}
      <GlassCard>
        <Text style={type.subtitle}>Log spending</Text>
        <Field label="Item" value={item} onChangeText={setItem} placeholder="e.g. Cake" autoCapitalize="words" />
        <Field label="Amount" value={amount} onChangeText={setAmount} placeholder="0.00" keyboardType="decimal-pad" />
        <PrimaryButton label="Add spending" onPress={onAdd} />
        {note ? <Text style={styles.note}>{note}</Text> : null}
      </GlassCard>
    </View>
  );
  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: r.pad, maxWidth: r.contentMaxWidth }]}>
        {r.twoPane ? (<View style={styles.twoPane}><StepRail current={4} vertical /><View style={{ flex: 1 }}>{body}</View></View>) : (<View><StepRail current={4} />{body}</View>)}
      </ScrollView>
      <BottomTabs current="/plan" />
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.ground },
  content: { alignSelf: 'center', width: '100%', paddingTop: 28, paddingBottom: 32 },
  headline: { color: palette.plum },
  big: { fontFamily: 'PlayfairDisplay_800ExtraBold', fontSize: 44, lineHeight: 48, color: palette.plum },
  meta: { ...type.body, color: palette.inkLight, marginTop: 4 },
  track: { height: 14, borderRadius: 7, backgroundColor: palette.plumSoft, marginTop: 12, overflow: 'hidden' },
  fill: { height: 14, borderRadius: 7, backgroundColor: palette.gold },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  remove: { ...type.caption, color: palette.error, marginTop: 8 },
  note: { ...type.bodyStrong, color: palette.plum, marginTop: 10 },
  twoPane: { flexDirection: 'row', alignItems: 'flex-start' },
});
