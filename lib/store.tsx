import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { generatePlan } from './ai';
import { firebaseConfigured } from './config';
import { seedEvents } from './data';
import {
  auth, db, createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail,
  signInWithEmailAndPassword, signOut as firebaseSignOut, updateProfile, type User,
} from './firebase';
import { doc, getDoc, setDoc, serverTimestamp } from './firebase';
import { signInWithGoogle } from './google';
import type { EventType, Guest, HistoryEntry, PlanEvent, Rsvp } from './types';

const EVENTS_KEY = 'eventprep:events:v1';
const HISTORY_KEY = 'eventprep:history:v1';
const SEEDED_KEY = 'eventprep:seeded:v1';
const ACTIVE_KEY = 'eventprep:active:v1';
const HISTORY_LIMIT = 40;

export interface AuthUser { uid: string; name: string | null; email: string | null; photo: string | null; provider: string | null; }

export interface AppState {
  events: PlanEvent[]; activeEvent: PlanEvent | null; activeId: string | null;
  setActiveId: (id: string) => void;
  history: HistoryEntry[]; showDemoData: boolean;
  user: AuthUser | null; authReady: boolean; guest: boolean;
  signIn: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<void>;
  updateDisplayName: (name: string) => Promise<void>;
  setAvatarData: (dataUrl: string) => Promise<void>;
  sendPasswordReset: () => Promise<void>;
  resetPasswordForEmail: (email: string) => Promise<void>;
  signOut: () => Promise<void>; continueAsGuest: () => void;
  createEvent: (input: { name: string; type: EventType; date: string; guestTarget: number; budget: number }) => PlanEvent;
  deleteEvent: (id: string) => void;
  applyPlan: (eventId: string) => Promise<'live' | 'demo'>;
  toggleTask: (eventId: string, taskId: string) => void;
  addGuest: (eventId: string, name: string) => void;
  setRsvp: (eventId: string, guestId: string, rsvp: Rsvp) => void;
  removeGuest: (eventId: string, guestId: string) => void;
  addExpense: (eventId: string, item: string, amount: number) => void;
  removeExpense: (eventId: string, expenseId: string) => void;
  reuseEvent: (eventId: string) => PlanEvent | null;
  recordHistory: (title: string, eventId: string | null) => void;
  clearHistory: () => void; clearDemoData: () => void;
  eventById: (id: string) => PlanEvent | undefined;
}

const AppContext = createContext<AppState | null>(null);
function loadJson<T>(raw: string | null): T | null { if (!raw) return null; try { return JSON.parse(raw) as T; } catch { return null; } }
function uid(prefix: string): string { return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`; }

async function upsertProfile(u: User): Promise<void> {
  if (!firebaseConfigured) return;
  try {
    const ref = doc(db, 'users', u.uid);
    const snap = await getDoc(ref);
    const base = { displayName: u.displayName ?? '', email: u.email ?? '', photoURL: u.photoURL ?? '', lastLoginAt: serverTimestamp() };
    if (!snap.exists()) await setDoc(ref, { ...base, createdAt: serverTimestamp() });
    else await setDoc(ref, base, { merge: true });
  } catch { /* best effort */ }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<PlanEvent[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [activeId, setActiveIdState] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [guest, setGuest] = useState(false);
  const eventsRef = useRef<PlanEvent[]>([]);
  const historyLoadedRef = useRef(false);

  useEffect(() => {
    void (async () => {
      const [eRaw, hRaw, seeded, aRaw] = await Promise.all([
        AsyncStorage.getItem(EVENTS_KEY), AsyncStorage.getItem(HISTORY_KEY),
        AsyncStorage.getItem(SEEDED_KEY), AsyncStorage.getItem(ACTIVE_KEY),
      ]);
      const e = loadJson<PlanEvent[]>(eRaw);
      if (e && e.length > 0) { setEvents(e); setActiveIdState(aRaw ?? e[0].id); }
      else if (!seeded) { const s = seedEvents(); setEvents(s); setActiveIdState(s[0].id); await AsyncStorage.setItem(SEEDED_KEY, '1'); }
      setHistory(loadJson<HistoryEntry[]>(hRaw) ?? []);
      historyLoadedRef.current = true;
    })();
  }, []);

  useEffect(() => { eventsRef.current = events; AsyncStorage.setItem(EVENTS_KEY, JSON.stringify(events)).catch(() => undefined); }, [events]);
  useEffect(() => { if (!historyLoadedRef.current) return; AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history)).catch(() => undefined); }, [history]);
  useEffect(() => { if (activeId) AsyncStorage.setItem(ACTIVE_KEY, activeId).catch(() => undefined); }, [activeId]);

  // Auth readiness waits for Firebase to finish restoring any persisted
  // session — never mark ready on the first onAuthStateChanged callback.
  useEffect(() => {
    let alive = true;
    void auth.authStateReady().then(() => { if (alive) setAuthReady(true); });
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) { setUser(null); return; }
      setUser({ uid: u.uid, name: u.displayName, email: u.email, photo: u.photoURL, provider: u.providerData[0]?.providerId ?? null });
      void upsertProfile(u);
      if (!firebaseConfigured) return;
      void (async () => {
        try {
          const snap = await getDoc(doc(db, 'users', u.uid));
          if (snap.exists()) {
            const data = snap.data();
            setUser((prev) => (prev && prev.uid === u.uid ? { ...prev, name: (data.displayName as string) || prev.name, photo: (data.photoData as string) || prev.photo } : prev));
          }
        } catch { /* keep auth profile */ }
      })();
    });
    return () => { alive = false; unsub(); };
  }, []);

  const visibleEvents = useMemo(() => events, [events]);
  const activeEvent = useMemo(() => visibleEvents.find((e) => e.id === activeId) ?? visibleEvents[0] ?? null, [visibleEvents, activeId]);
  const showDemoData = useMemo(() => visibleEvents.some((e) => e.isDemo), [visibleEvents]);

  const setActiveId = useCallback((id: string) => setActiveIdState(id), []);
  const signIn = useCallback(async () => { await signInWithGoogle(); }, []);
  const signInWithEmail = useCallback(async (email: string, password: string) => { await signInWithEmailAndPassword(auth, email.trim(), password); }, []);
  const signUpWithEmail = useCallback(async (name: string, email: string, password: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const cleanName = name.trim();
    if (cleanName) {
      await updateProfile(cred.user, { displayName: cleanName });
      setUser({ uid: cred.user.uid, name: cleanName, email: cred.user.email, photo: null, provider: 'password' });
      void upsertProfile({ ...cred.user, displayName: cleanName } as User);
    }
  }, []);
  const updateDisplayName = useCallback(async (name: string) => {
    const cu = auth.currentUser; if (!cu) return; const clean = name.trim();
    await updateProfile(cu, { displayName: clean });
    if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { displayName: clean }, { merge: true });
    setUser((prev) => (prev ? { ...prev, name: clean } : prev));
  }, []);
  const setAvatarData = useCallback(async (dataUrl: string) => {
    const cu = auth.currentUser; if (!cu) return;
    if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { photoData: dataUrl }, { merge: true });
    setUser((prev) => (prev ? { ...prev, photo: dataUrl } : prev));
  }, []);
  const sendPasswordReset = useCallback(async () => { const cu = auth.currentUser; if (!cu?.email) return; await sendPasswordResetEmail(auth, cu.email); }, []);
  const resetPasswordForEmail = useCallback(async (email: string) => { await sendPasswordResetEmail(auth, email.trim()); }, []);
  const signOut = useCallback(async () => { await firebaseSignOut(auth); setGuest(false); }, []);
  const continueAsGuest = useCallback(() => { setGuest(true); }, []);

  const recordHistory = useCallback((title: string, eventId: string | null) => {
    const full: HistoryEntry = { id: uid('h'), at: Date.now(), title, eventId };
    setHistory((prev) => [full, ...prev].slice(0, HISTORY_LIMIT));
  }, []);
  const clearHistory = useCallback(() => setHistory([]), []);

  const patchEvent = useCallback((id: string, fn: (e: PlanEvent) => PlanEvent) => {
    setEvents((prev) => prev.map((e) => (e.id === id ? fn(e) : e)));
  }, []);

  const createEvent: AppState['createEvent'] = useCallback((input) => {
    const full: PlanEvent = {
      id: uid('event'), name: input.name.trim(), type: input.type, date: input.date,
      guestTarget: Math.max(1, Math.floor(input.guestTarget) || 1), budget: Math.max(0, input.budget || 0),
      guests: [], tasks: [], menu: [], shopping: [], expenses: [], planSource: null, isDemo: false,
    };
    setEvents((prev) => [full, ...prev]); setActiveIdState(full.id);
    recordHistory(`Created ${full.name}`, full.id);
    return full;
  }, [recordHistory]);

  const deleteEvent = useCallback((id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
    setActiveIdState((prev) => (prev === id ? null : prev));
  }, []);

  const applyPlan = useCallback(async (eventId: string): Promise<'live' | 'demo'> => {
    const ev = eventsRef.current.find((e) => e.id === eventId); if (!ev) return 'demo';
    const plan = await generatePlan({ eventType: ev.type, guests: ev.guestTarget, budget: ev.budget });
    patchEvent(eventId, (e) => ({
      ...e, planSource: plan.source, menu: plan.menu, shopping: plan.shopping,
      tasks: plan.tasks.map((t, i) => ({ ...t, id: uid(`task${i}`), done: false })),
    }));
    recordHistory(`Planned ${ev.name}`, eventId);
    return plan.source;
  }, [patchEvent, recordHistory]);

  const toggleTask = useCallback((eventId: string, taskId: string) => {
    patchEvent(eventId, (e) => ({ ...e, tasks: e.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)) }));
  }, [patchEvent]);
  const addGuest = useCallback((eventId: string, name: string) => {
    const g: Guest = { id: uid('guest'), name: name.trim(), rsvp: 'invited' };
    patchEvent(eventId, (e) => ({ ...e, guests: [...e.guests, g] }));
  }, [patchEvent]);
  const setRsvp = useCallback((eventId: string, guestId: string, rsvp: Rsvp) => {
    patchEvent(eventId, (e) => ({ ...e, guests: e.guests.map((g) => (g.id === guestId ? { ...g, rsvp } : g)) }));
  }, [patchEvent]);
  const removeGuest = useCallback((eventId: string, guestId: string) => {
    patchEvent(eventId, (e) => ({ ...e, guests: e.guests.filter((g) => g.id !== guestId) }));
  }, [patchEvent]);
  const addExpense = useCallback((eventId: string, item: string, amount: number) => {
    patchEvent(eventId, (e) => ({ ...e, expenses: [...e.expenses, { id: uid('exp'), item: item.trim(), amount }] }));
  }, [patchEvent]);
  const removeExpense = useCallback((eventId: string, expenseId: string) => {
    patchEvent(eventId, (e) => ({ ...e, expenses: e.expenses.filter((x) => x.id !== expenseId) }));
  }, [patchEvent]);
  const reuseEvent = useCallback((eventId: string): PlanEvent | null => {
    const src = eventsRef.current.find((e) => e.id === eventId); if (!src) return null;
    const copy: PlanEvent = { ...src, id: uid('event'), name: `${src.name} (again)`, isDemo: false, tasks: src.tasks.map((t) => ({ ...t, done: false })) };
    setEvents((prev) => [copy, ...prev]); setActiveIdState(copy.id);
    recordHistory(`Reused ${src.name}`, copy.id);
    return copy;
  }, [recordHistory]);
  const clearDemoData = useCallback(() => {
    setEvents((prev) => prev.filter((e) => !e.isDemo));
  }, []);
  const eventById = useCallback((id: string) => eventsRef.current.find((e) => e.id === id), []);

  const value: AppState = {
    events: visibleEvents, activeEvent, activeId: activeEvent?.id ?? null, setActiveId, history, showDemoData,
    user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData,
    sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, createEvent, deleteEvent, applyPlan,
    toggleTask, addGuest, setRsvp, removeGuest, addExpense, removeExpense, reuseEvent, recordHistory, clearHistory, clearDemoData, eventById,
  };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
