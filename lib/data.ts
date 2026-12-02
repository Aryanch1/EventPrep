import { generatePlanDemo } from './demoPlan';
import type { PlanEvent } from './types';

/** Seeded demo event — clearly labelled DEMO in the app, clearable from Settings. */
export function seedEvents(): PlanEvent[] {
  const plan = generatePlanDemo({ eventType: 'birthday', guests: 12, budget: 300 });
  const inTenDays = new Date();
  inTenDays.setDate(inTenDays.getDate() + 10);
  const iso = `${inTenDays.getFullYear()}-${String(inTenDays.getMonth() + 1).padStart(2, '0')}-${String(inTenDays.getDate()).padStart(2, '0')}`;
  const names: [string, 'invited' | 'confirmed' | 'maybe' | 'declined'][] = [
    ['Priya', 'confirmed'], ['Arjun', 'confirmed'], ['Meera', 'confirmed'], ['Sam', 'confirmed'],
    ['Lena', 'confirmed'], ['Omar', 'confirmed'], ['Nina', 'maybe'], ['Tom', 'maybe'],
    ['Ava', 'invited'], ['Ben', 'invited'], ['Zoe', 'invited'], ['Max', 'declined'],
  ];
  return [
    {
      id: 'demo-maya-birthday',
      name: "Maya's Birthday Dinner",
      type: 'birthday',
      date: iso,
      guestTarget: 12,
      budget: 300,
      guests: names.map(([name, rsvp], i) => ({ id: `demo-guest-${i + 1}`, name, rsvp })),
      tasks: plan.tasks.map((t, i) => ({ ...t, id: `demo-task-${i + 1}`, done: i < 3 })),
      menu: plan.menu,
      shopping: plan.shopping,
      expenses: [
        { id: 'demo-exp-1', item: 'Birthday cake deposit', amount: 45 },
        { id: 'demo-exp-2', item: 'Drinks and ice', amount: 38.5 },
        { id: 'demo-exp-3', item: 'Balloons and candles', amount: 16.25 },
      ],
      planSource: 'demo',
      isDemo: true,
    },
  ];
}
