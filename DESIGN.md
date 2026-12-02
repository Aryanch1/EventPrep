# EventPrep — Design Spec

Figma: https://www.figma.com/design/f9A3loL12hAO3ysYHSJT4v ("EventPrep — Daily App")

## Identity (distinct on purpose)

EventPrep is an elegant celebration planner. Previous app ChoreChart used a kitchen corkboard look, cherry red #D64545, Baloo 2, a stacked card deck and a flat bottom tab bar. EventPrep shares none of that:

- Palette: deep plum #4A2545 primary (the ONE theme colour), champagne gold #C9A227 accent, warm ivory #FBF7EF surfaces, ink #241A22.
- Display font: Playfair Display 700/800 (@expo-google-fonts/playfair-display). Prior apps used Sora, Fraunces, Bricolage Grotesque, Archivo, Space Grotesk, DM Serif Display, Bebas Neue, Zilla Slab and Baloo 2 — Playfair Display is new.
- Navigation: a vertical STEP RAIL for the Plan flow (1 Plan, 2 Guests, 3 Tasks, 4 Budget) rendered as a top step progress header on phones and a slim left rail at 840dp and up. Bottom navigation is a simple elegant labelled ivory bar (Events, Plan, Guests, Settings) with a plum active state. Not a deck, not a floating glass pill.
- Hero: typographic — a huge Playfair headline plus a big countdown number (days to the event) as the data hero. No photo hero.
- Cards at 28px radius, pill buttons (solid plum primary with a subtle gradient and soft glow shadow, soft ivory secondary), circular icon buttons and step dots, spring press states (Reanimated scale to about 0.95 with overshoot, expo-haptics on primary actions, mobile only).
- Glass: any frosted surface uses the two layer structure — an outer view carries background and shadow, an inner view with overflow hidden clips the expo-blur layer. A bare BlurView with elevation is banned (it paints a hard white plate on Android).
- Refresh motif: a gold ribbon unfurling with confetti dots rising, scrubbed by the pull; on web the same animation is wired to a header refresh button. Never the stock spinner alone.

## Tokens

One theme file (lib/theme.ts): palette, 8 point spacing grid, radii (cards 28, sheets 38, pills fully round, inputs 24), type scale (display 38/52, title 24, subtitle 17, body 15, caption 12, label 11), soft shadows plus a plum glow for the primary CTA. Breakpoints via useWindowDimensions: under 600 single column; 600 to 840 wider content cap; 840 and up two pane (list left, detail right, clear of the centre crease); 1280 and up a centred shell capped at about 1120. No horizontal scroll, no truncated text, tap targets at least 44px.

## Screen inventory and flow

Splash moment (ivory hold while Playfair loads) → Welcome gate (Continue with Google, Create account with display name and confirm password match check, Log in with Forgot password reset email, Continue without an account for one visit) → Home (typographic headline, countdown data hero, event list, quick actions) → New Event (type chips, date, guest and budget steppers) → Plan (step rail step 1: overview, plan generator with DEMO or LIVE AI badge, menu ideas, grouped shopping list, timeline preview) → Guests (step 2: RSVP chips, confirmed versus target, add guest with in place confirmation) → Tasks (step 3: phased checklist with a progress pill) → Budget (step 4: big spent number, per head figure, gold remaining bar, spent log with in place confirmation) → Event detail (at a glance card plus step shortcuts and delete) → Settings (profile editor with resized picture, email and sign in method, password reset for password accounts, sign out; guest account card; demo data clear; history with one tap reuse and clear history; About reads the version from app.json) → Help (six plain questions). Empty states: no events, no plan yet, no guests, nothing spent, no history, event not found — each with a next step.

Transition plan: stack screens slide from the right; cards rise with a stagger on first render; buttons compress on press with a spring and settle with a slight overshoot; selector chips pop when selected; the ribbon refresh plays while data settles, then content springs back. Selections start fresh each visit; history is saved.

## Self-check scores (honest, pre-publish)

Quality is scored against the premium bar in the design references (bold display type, one theme colour with discipline, everything rounded, generous whitespace, big numbers with quiet labels). Distinctness asks: could this screen be mistaken for ChoreChart's? 

| Screen | Quality | Distinctness | Notes |
|---|---|---|---|
| Home | 90% | 95% | Typographic hero and 84px countdown number carry the screen; no deck, no photo. |
| Welcome | 88% | 90% | Plum full screen with Playfair headline; standard account flow, on brand. |
| New Event | 88% | 90% | Chips plus steppers; form density keeps it below Home. |
| Plan | 90% | 95% | Step rail is the signature; menu and shopping read like a printed programme. |
| Tasks | 88% | 92% | Phased cards with circular checks; plainer than Plan by design. |
| Guests | 88% | 90% | RSVP chips pop on select; confirmed versus target is the data moment. |
| Budget | 90% | 92% | Big Playfair spent figure and gold bar; numbers do the design work. |
| Event detail | 86% | 88% | A glance card plus shortcuts; functional rather than showpiece. |
| Settings | 85% | 85% | Standard profile and history patterns in EventPrep tokens. |
| Help | 85% | 85% | Quiet question cards; restraint is the point. |

## Responsive checks

Widths to verify on the live build: 360, 390, 430 (phones), 600 (foldable folded), 840 (tablet and foldable unfolded, two pane with the step rail on the left), 1024 and 1440 (centred shell). The local export is served and route checked in the build run; visual width checks complete at publish.
