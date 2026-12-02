import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BottomTabs, DemoBadge, GlassCard, PrimaryButton, Ribbon } from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, spacing, type, useResponsive } from '@/lib/theme';
import { daysUntil, EVENT_TYPES, readiness } from '@/lib/types';

export default function HomeScreen() {
  const { events, activeEvent, setActiveId } = useApp();
  const router = useRouter();
  const r = useResponsive();
  const [refreshing, setRefreshing] = useState(false);
  const days = activeEvent ? daysUntil(activeEvent.date) : 0;
  const ready = activeEvent ? readiness(activeEvent) : 0;
  const onRefresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 900); };

  const list = (
    <View style={{ gap: 12 }}>
      {events.length === 0 ? (
        <GlassCard><Text style={type.body}>No events yet. Create your first gathering and EventPrep will build the plan.</Text></GlassCard>
      ) : events.map((e) => (
        <Pressable key={e.id} onPress={() => { setActiveId(e.id); router.push(`/event/${e.id}` as never); }} accessibilityRole="button">
          <GlassCard>
            <View style={styles.rowBetween}>
              <Text style={type.subtitle}>{e.name}</Text>
              {e.isDemo ? <DemoBadge /> : null}
            </View>
            <Text style={styles.meta}>{EVENT_TYPES.find((t) => t.id === e.type)?.label} · {e.date} · {e.guestTarget} guests</Text>
            <Text style={styles.meta}>{readiness(e)}% ready · {daysUntil(e.date)} days to go</Text>
          </GlassCard>
        </Pressable>
      ))}
    </View>
  );

  const hero = activeEvent ? (
    <View>
      <Text style={styles.kicker}>EVERY GATHERING, HANDLED</Text>
      <Text style={[r.display, styles.headline]}>{activeEvent.name}</Text>
      <View style={styles.countRow}>
        <Text style={styles.bigNumber}>{days < 0 ? 0 : days}</Text>
        <View>
          <Text style={type.subtitle}>{days === 1 ? 'day to go' : 'days to go'}</Text>
          <Text style={styles.meta}>{ready}% ready · {activeEvent.date}</Text>
        </View>
      </View>
      <View style={{ gap: 10, marginTop: spacing.md }}>
        <PrimaryButton label="Open the plan" onPress={() => router.push('/plan')} />
        <PrimaryButton label="New event" onPress={() => router.push('/new')} />
      </View>
    </View>
  ) : (
    <View>
      <Text style={styles.kicker}>EVERY GATHERING, HANDLED</Text>
      <Text style={[r.display, styles.headline]}>Plan a gathering people remember.</Text>
      <View style={{ marginTop: spacing.md }}><PrimaryButton label="New event" onPress={() => router.push('/new')} /></View>
    </View>
  );

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingHorizontal: r.pad, maxWidth: r.contentMaxWidth }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.gold} />}
      >
        <View style={styles.refreshRow}><Ribbon active={refreshing} /><Pressable onPress={onRefresh} accessibilityRole="button" style={styles.refreshBtn}><Text style={styles.refreshText}>Refresh</Text></Pressable></View>
        {r.twoPane ? (
          <View style={styles.twoPane}><View style={styles.paneLeft}>{hero}</View><View style={styles.paneRight}>{list}</View></View>
        ) : (<View style={{ gap: spacing.lg }}>{hero}{list}</View>)}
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
  countRow: { flexDirection: 'row', alignItems: 'center', gap: 18, marginTop: 14 },
  bigNumber: { fontFamily: 'PlayfairDisplay_800ExtraBold', fontSize: 84, lineHeight: 88, color: palette.plum },
  meta: { ...type.body, color: palette.inkLight, marginTop: 4 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  twoPane: { flexDirection: 'row', gap: 28 },
  paneLeft: { flex: 1, paddingRight: 12 },
  paneRight: { flex: 1 },
  refreshRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  refreshBtn: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 },
  refreshText: { ...type.caption, color: palette.plum },
});
