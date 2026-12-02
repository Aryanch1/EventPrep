import type { EventPlan, EventType, Phase } from './types';

/**
 * On-device demo plan generator. Deterministic and honest: given an
 * event type, a guest count and a total budget it builds a phased task
 * timeline, a menu fitted to the budget per head, and a shopping list
 * grouped by category. The output shape matches the Python endpoint
 * (api/plan.py) exactly, so the app can swap DEMO for LIVE AI without
 * changing any screen. No facts are invented about a real venue or
 * person; everything scales from the three inputs only.
 */

export interface PlanInput {
  eventType: EventType;
  guests: number;
  budget: number;
}

const MENUS: Record<EventType, { low: string[]; mid: string[]; high: string[] }> = {
  birthday: {
    low: ['Sheet cake with candles', 'Lemonade and iced tea', 'Popcorn and pretzel bowls', 'Fruit skewers'],
    mid: ['Layer cake from a local bakery', 'Mini sliders with two sauces', 'Garden salad cups', 'Sparkling lemonade'],
    high: ['Custom celebration cake', 'Carving station with two mains', 'Passed appetisers', 'Dessert table with three choices'],
  },
  dinner: {
    low: ['One pot pasta with garlic bread', 'Simple green salad', 'Seasonal fruit crumble', 'Infused water and tea'],
    mid: ['Roast chicken with herbs', 'Seasonal vegetables', 'Fresh bread and butter', 'Chocolate mousse cups'],
    high: ['Three course plated dinner', 'Starter soup or salad', 'Two mains with sides', 'Cheese course and dessert'],
  },
  housewarming: {
    low: ['Big batch chilli with rice', 'Cornbread', 'Crudites with dip', 'Lemonade'],
    mid: ['Slow cooker pulled chicken', 'Two hearty salads', 'Warm rolls', 'Brownie tray'],
    high: ['Grazing table with cheeses and meats', 'Hot dish station', 'Signature welcome drink', 'Assorted mini desserts'],
  },
  celebration: {
    low: ['Sandwich platter', 'Crisps and dips', 'Cupcakes', 'Soft drinks and water'],
    mid: ['Buffet with one hot main', 'Two salads and bread', 'Celebration cake', 'Sparkling drinks'],
    high: ['Full buffet with two mains', 'Canapes on arrival', 'Celebration cake plus dessert bar', 'Coffee and tea station'],
  },
  custom: {
    low: ['Simple buffet main', 'One salad', 'Bread rolls', 'Soft drinks'],
    mid: ['Buffet main plus a second dish', 'Two salads', 'A celebration dessert', 'Sparkling drinks'],
    high: ['Two mains with sides', 'Starter bites', 'Dessert selection', 'Coffee and tea station'],
  },
};

function phaseTasks(type: EventType, guests: number, perHead: number): { phase: Phase; title: string }[] {
  const label =
    type === 'birthday' ? 'birthday' : type === 'dinner' ? 'dinner' : type === 'housewarming' ? 'housewarming' : 'gathering';
  const tasks: { phase: Phase; title: string }[] = [
    { phase: 'Weeks before', title: `Set the date, time and place for the ${label}` },
    { phase: 'Weeks before', title: `Invite ${guests} guest${guests === 1 ? '' : 's'} and ask about food needs` },
    { phase: 'Weeks before', title: 'Confirm the budget and the menu plan' },
    { phase: 'Days before', title: 'Chase any guests who have not replied' },
    { phase: 'Days before', title: 'Buy drinks, dry goods and decorations' },
    { phase: 'Days before', title: 'Check chairs, plates, glasses and serving dishes' },
    { phase: 'Day before', title: 'Buy fresh food from the shopping list' },
    { phase: 'Day before', title: 'Chill drinks and prep anything that keeps overnight' },
    { phase: 'Day before', title: 'Set up the room and the serving table' },
    { phase: 'Day of', title: 'Cook or collect the main dishes' },
    { phase: 'Day of', title: 'Lay out food and drinks before guests arrive' },
    { phase: 'Day of', title: 'Welcome guests, then enjoy the gathering' },
  ];
  if (type === 'birthday') tasks.splice(3, 0, { phase: 'Weeks before', title: 'Order or plan the birthday cake' });
  if (type === 'housewarming') tasks.splice(3, 0, { phase: 'Weeks before', title: 'Plan a short tour route through the new home' });
  if (perHead >= 40) tasks.splice(5, 0, { phase: 'Days before', title: 'Confirm any hired help or ordered food delivery times' });
  return tasks;
}

function shoppingFor(menu: string[], type: EventType): { category: string; items: string[] }[] {
  const groups: { category: string; items: string[] }[] = [
    { category: 'Food', items: ['Main dish ingredients', 'Salad and vegetable ingredients', 'Bread or rice for the table'] },
    { category: 'Drinks', items: ['Soft drinks', 'Water and ice', 'Tea and coffee'] },
    { category: 'Sweet', items: [menu[0] ?? 'A celebration dessert', 'Napkins for cake or dessert'] },
    { category: 'Table', items: ['Plates and cutlery', 'Glasses or cups', 'Serving spoons and a table cover'] },
    { category: 'Decor', items: type === 'birthday' ? ['Candles', 'Balloons or a banner'] : ['Fresh flowers or a simple centrepiece', 'Candles'] },
  ];
  return groups;
}

/** Build a complete plan. Guests are clamped to 1..200, budget to 0..100000. */
export function generatePlanDemo(input: PlanInput): EventPlan {
  const guests = Math.max(1, Math.min(200, Math.floor(Number.isFinite(input.guests) ? input.guests : 0) || 1));
  const budget = Math.max(0, Math.min(100000, Number.isFinite(input.budget) ? input.budget : 0));
  const perHead = budget > 0 ? Math.round((budget / guests) * 100) / 100 : 0;
  const tier = perHead < 15 ? 'low' : perHead < 40 ? 'mid' : 'high';
  const menu = MENUS[input.eventType] ? MENUS[input.eventType][tier] : MENUS.custom[tier];
  return {
    tasks: phaseTasks(input.eventType, guests, perHead),
    menu: [...menu],
    shopping: shoppingFor(menu, input.eventType),
    source: 'demo',
    perHead,
  };
}
