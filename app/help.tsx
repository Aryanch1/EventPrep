import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomTabs, GhostButton, GlassCard } from '@/components/ui';
import { palette, type, useResponsive } from '@/lib/theme';

const QA: { q: string; a: string }[] = [
  { q: 'How does planning work?', a: 'Create an event with a type, date, guest count and budget. On the Plan step, generate a plan: a task timeline in four phases, menu ideas fitted to your budget per head, and a shopping list grouped by category.' },
  { q: 'What does DEMO mean?', a: 'Plans labelled DEMO were made on your device by the built in demo generator. When the live service is configured, plans are labelled LIVE AI instead. The app never presents demo output as live.' },
  { q: 'How do RSVPs work?', a: 'On the Guests step, add names and set each guest to invited, confirmed, maybe or declined. The confirmed count is compared with your target guest count.' },
  { q: 'How does the budget work?', a: 'On the Budget step, log each purchase with an item and amount. EventPrep shows the spent total, the per head figure, and what remains, with a gold bar for the share used.' },
  { q: 'Do my selections carry over?', a: 'No. Every visit starts fresh, while your history of past events is saved in Settings for one tap reuse. You can clear history there at any time.' },
  { q: 'Is my data private?', a: 'Events stay on your device. When accounts are set up, your data lives under your own account only, and nobody else can read it.' },
];

export default function HelpScreen() {
  const router = useRouter();
  const { pad, contentMaxWidth } = useResponsive();
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}>
        <Text style={styles.title}>Help</Text>
        {QA.map((item) => (
          <View key={item.q} style={{ marginBottom: 12 }}>
            <GlassCard>
              <Text style={type.subtitle}>{item.q}</Text>
              <Text style={styles.body}>{item.a}</Text>
            </GlassCard>
          </View>
        ))}
        <GhostButton label="Back to Settings" onPress={() => router.replace('/settings')} />
      </ScrollView>
      <BottomTabs current="/settings" />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 24, paddingBottom: 32, alignSelf: 'center', width: '100%' },
  title: { fontFamily: 'PlayfairDisplay_800ExtraBold', fontSize: 34, lineHeight: 38, color: palette.plum, marginBottom: 16 },
  body: { ...type.body, color: palette.body, marginTop: 6 },
});
