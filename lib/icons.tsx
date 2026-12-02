import React from 'react';
import { View } from 'react-native';

import { palette } from './theme';

/**
 * EventPrep icon system — flat MaterialCommunityIcons on tinted discs.
 * No stock photos and no photo hero: the visual language is type,
 * plum and gold discs, and the ribbon mark below.
 */

/** The gold ribbon — the app's refresh motif: a ribbon that unfurls with confetti dots rising. */
export function RibbonMark({ size = 30, color = palette.gold }: { size?: number; color?: string }) {
  const dot = size * 0.18;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: size * 0.9, height: size * 0.34, borderRadius: size, backgroundColor: color }} />
      <View style={{ position: 'absolute', width: dot, height: dot, borderRadius: dot, backgroundColor: palette.plum, transform: [{ translateX: -size * 0.3 }, { translateY: -size * 0.32 }] }} />
      <View style={{ position: 'absolute', width: dot, height: dot, borderRadius: dot, backgroundColor: color, transform: [{ translateY: -size * 0.42 }] }} />
      <View style={{ position: 'absolute', width: dot, height: dot, borderRadius: dot, backgroundColor: palette.plum, opacity: 0.7, transform: [{ translateX: size * 0.3 }, { translateY: -size * 0.32 }] }} />
    </View>
  );
}
