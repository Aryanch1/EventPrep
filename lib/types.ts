/** EventPrep types — events, guests, tasks, spending, history, profile. */
export type EventType = 'birthday' | 'dinner' | 'housewarming' | 'celebration' | 'custom';
export const EVENT_TYPES: { id: EventType; label: string; blurb: string }[] = [
  { id: 'birthday', label: 'Birthday', blurb: 'Cake, candles and people you love' },
  { id: 'dinner', label: 'Dinner', blurb: 'A table, a menu and good company' },
  { id: 'housewarming', label: 'Housewarming', blurb: 'A new home, warmed by friends' },
  { id: 'celebration', label: 'Celebration', blurb: 'Any happy reason to gather' },
  { id: 'custom', label: 'Custom', blurb: 'Your own kind of gathering' },
];
export type Rsvp = 'invited' | 'confirmed' | 'maybe' | 'declined';
export const RSVPS: { id: Rsvp; label: string }[] = [
  { id: 'invited', label: 'Invited' }, { id: 'confirmed', label: 'Confirmed' },
  { id: 'maybe', label: 'Maybe' }, { id: 'declined', label: 'Declined' },
];
export type Phase = 'Weeks before' | 'Days before' | 'Day before' | 'Day of';
export const PHASES: Phase[] = ['Weeks before', 'Days before', 'Day before', 'Day of'];
export interface PlanTask { id: string; phase: Phase; title: string; done: boolean; }
export interface ShopGroup { category: string; items: string[]; }
export interface EventPlan { tasks: { phase: Phase; title: string }[]; menu: string[]; shopping: ShopGroup[]; source: 'live' | 'demo'; perHead: number; }
export interface Guest { id: string; name: string; rsvp: Rsvp; }
export interface Expense { id: string; item: string; amount: number; }
export interface PlanEvent {
  id: string; name: string; type: EventType; date: string; guestTarget: number; budget: number;
  guests: Guest[]; tasks: PlanTask[]; menu: string[]; shopping: ShopGroup[];
  expenses: Expense[]; planSource: 'live' | 'demo' | null; isDemo: boolean;
}
export interface HistoryEntry { id: string; at: number; title: string; eventId: string | null; }
export interface UserProfile { uid: string; name: string | null; email: string | null; photo: string | null; provider: string | null; }
export function toIso(d: Date): string { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
export function todayIso(): string { return toIso(new Date()); }
export function daysUntil(dateIso: string): number {
  const now = new Date(); now.setHours(0, 0, 0, 0);
  const t = new Date(`${dateIso}T00:00:00`); if (Number.isNaN(t.getTime())) return 0;
  return Math.round((t.getTime() - now.getTime()) / 86400000);
}
export function readiness(e: PlanEvent): number { if (e.tasks.length === 0) return 0; return Math.round((e.tasks.filter((t) => t.done).length / e.tasks.length) * 100); }
export function spentTotal(e: PlanEvent): number { return e.expenses.reduce((s, x) => s + x.amount, 0); }
export function confirmedCount(e: PlanEvent): number { return e.guests.filter((g) => g.rsvp === 'confirmed').length; }
export function money(n: number): string { return `$${n.toFixed(2)}`; }
