# EventPrep

Every gathering, handled.

EventPrep is an event and gathering planner for birthdays, housewarmings, dinners and small celebrations. Create an event, generate a plan, track guests, work the checklist, and watch the budget — all in one calm, elegant app.

## Who it helps

Anyone hosting a small gathering who wants the planning out of their head: birthday hosts, dinner hosts, new homeowners, and families organising a celebration on a budget.

## Features

- Create an event: name, type (birthday, dinner, housewarming, celebration, custom), date, guest count and budget total.
- Plan generator: from type, guest count and budget it builds a task timeline grouped by phase (Weeks before, Days before, Day before, Day of) with checkable tasks, menu ideas fitted to the budget per head, and a shopping list grouped by category. Plans are honestly labelled DEMO (on-device generator) or LIVE AI.
- Guests: a guest list with RSVP states (invited, confirmed, maybe, declined), add and remove guests, and a confirmed count against your target.
- Budget: budget total, a spent log (item and amount), the per head figure, and a remaining bar.
- Home: next event countdown with a big days number, readiness percent from tasks done, and quick actions.
- Accounts: Welcome gate with Continue with Google, email sign up and log in, forgot password, and guest mode for one visit. Signed in users stay signed in.
- History: past events saved in Settings for one tap reuse, with a clear history control. Selections start fresh each visit.
- Seeded demo event (Maya's Birthday Dinner, 12 guests) labelled DEMO, clearable from Settings.

## Design

Designed in Figma: https://www.figma.com/design/f9A3loL12hAO3ysYHSJT4v

Deep plum and champagne gold on warm ivory, Playfair Display headlines, a numbered step rail for the Plan flow, spring press states, a gold ribbon pull to refresh, and layouts that adapt from small phones to tablets, foldables and desktop. See DESIGN.md for the full spec.

## Live link

Live link coming soon.

## Run it

Install dependencies once:

```
npm install
```

- Android: `npm run android` (or open the project in Expo Go)
- iOS: `npm run ios` (Expo Go; there is no App Store build)
- Web: `npm run web`

## Tech stack

React Native, Expo SDK 58, TypeScript, Expo Router, React Native Reanimated, Firebase Authentication and Firestore (per user data under users/{uid} with owner only rules), Google Gemini (gemini-3.5-flash-lite) through a Python serverless endpoint (api/plan.py, key server side only). Without a key or a Firebase project the app runs fully in local and guest demo mode.

## License

MIT License. Copyright (c) 2026 Aryanmouli Cherupalli. See LICENSE.

© Aryanmouli Cherupalli
