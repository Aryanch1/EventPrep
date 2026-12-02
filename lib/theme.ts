import { useWindowDimensions } from 'react-native';
/**
 * EventPrep design tokens.
 * Identity: an elegant celebration planner. Deep plum #4A2545 is the
 * ONE theme colour, champagne gold #C9A227 the accent, warm ivory
 * #FBF7EF the ground, ink #241A22. Playfair Display (700/800) is the
 * display face — never used by a prior app. Navigation is an elegant
 * labelled ivory bottom bar (Events / Plan / Guests / Settings) with a
 * plum active state, plus a numbered STEP RAIL for the Plan flow
 * (Plan, Guests, Tasks, Budget): a top step-progress header on phones
 * and a slim left rail at 840dp and up. Hero treatment is typographic:
 * a huge Playfair headline plus a big countdown number as data hero.
 * No photo hero, no deck, no floating glass pill tab bar.
 * Deliberately unlike ChoreChart: cherry red #D64545, Baloo 2, a
 * stacked card deck and a flat bottom tab bar on a corkboard look.
 */
export const palette = {
  ground: '#FBF7EF', groundDeep: '#F3EAD8',
  plum: '#4A2545', plumDeep: '#351A31', plumSoft: '#F1E6EF', plumPale: '#FAF3F8',
  gold: '#C9A227', goldDeep: '#9A7B1A', goldSoft: '#F7EECD',
  ink: '#241A22', inkSoft: '#4A3A46', inkLight: '#7A6A74',
  ok: '#3E7C4F', okSoft: '#E4F0E6', warn: '#B7791F', warnSoft: '#F7EECD',
  error: '#B42318', errorSoft: '#FDECEA', success: '#3E7C4F', successSoft: '#E4F0E6',
  body: '#4A3A46', muted: '#9A8A94', line: 'rgba(36, 26, 34, 0.12)',
  surface: '#FFFFFF', glass: 'rgba(255, 255, 255, 0.62)', glassStrong: 'rgba(255, 255, 255, 0.88)',
  sheet: 'rgba(255, 255, 255, 0.94)', aurora: ['#FBF7EF', '#FAF3F8', '#F7EECD'] as const,
} as const;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 12, md: 18, card: 28, sheet: 38, pill: 999, input: 24 } as const;
export const font = { display: 'PlayfairDisplay_700Bold', displayHeavy: 'PlayfairDisplay_800ExtraBold', bold: 'PlayfairDisplay_700Bold' } as const;
export const type = {
  display: { fontFamily: font.displayHeavy, fontSize: 38, lineHeight: 44, letterSpacing: 0.2 },
  displayWide: { fontFamily: font.displayHeavy, fontSize: 52, lineHeight: 58, letterSpacing: 0.2 },
  title: { fontFamily: font.display, fontSize: 24, lineHeight: 30, letterSpacing: 0.2 },
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.6 },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.1 },
} as const;
export const shadows = {
  card: { shadowColor: '#241A22', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 24, elevation: 6 },
  glow: { shadowColor: '#4A2545', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 18, elevation: 8 },
  float: { shadowColor: '#241A22', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 3 },
} as const;
export type Breakpoint = 'compact' | 'medium' | 'wide' | 'desktop';
export interface Responsive { breakpoint: Breakpoint; width: number; contentMaxWidth: number; pad: number; columns: number; twoPane: boolean; display: typeof type.display | typeof type.displayWide; }
export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  if (width < 600) return { breakpoint: 'compact', width, contentMaxWidth: width, pad: 20, columns: 1, twoPane: false, display: type.display };
  if (width < 840) return { breakpoint: 'medium', width, contentMaxWidth: 640, pad: 28, columns: 1, twoPane: false, display: type.displayWide };
  if (width < 1280) return { breakpoint: 'wide', width, contentMaxWidth: 1024, pad: 32, columns: 2, twoPane: true, display: type.displayWide };
  return { breakpoint: 'desktop', width, contentMaxWidth: 1120, pad: 40, columns: 3, twoPane: true, display: type.displayWide };
}
