import { Platform } from 'react-native';

import { API_BASE, API_BASE_DEFAULT, backendUrl } from './config';
import { generatePlanDemo, type PlanInput } from './demoPlan';
import type { EventPlan } from './types';

/**
 * EventPrep plan client. The Python backend serves POST /api/plan and
 * returns the same shape as the on-device generator. When it does not
 * answer — no deployment yet, no key, no network — the call falls back
 * to lib/demoPlan.ts and the result is labelled DEMO, so a plan is
 * always available and demo output is never presented as live.
 * No API key lives in this file or anywhere in app code.
 */

function baseUrl(): string {
  if (API_BASE) return API_BASE;
  if (Platform.OS === 'web') return '';
  return API_BASE_DEFAULT;
}

export function backendConfigured(): boolean {
  return backendUrl.trim().length > 0 || Platform.OS !== 'web';
}

export async function generatePlan(input: PlanInput): Promise<EventPlan> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(`${baseUrl()}/api/plan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
      signal: controller.signal,
    });
    if (res.ok) {
      const data = (await res.json()) as EventPlan;
      if (data && Array.isArray(data.tasks) && Array.isArray(data.menu) && Array.isArray(data.shopping)) {
        return { ...data, source: 'live' };
      }
    }
  } catch {
    // Fall through to the demo generator.
  } finally {
    clearTimeout(timer);
  }
  return generatePlanDemo(input);
}
