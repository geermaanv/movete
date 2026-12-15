import { Block, EXERCISES, EXERCISE_BY_ID, Exercise } from '../data/exercises';
import type { AppState, ExerciseState, ProgressionChange, Settings, SnackLog } from './types';

export const BLOCK_ROTATION: Block[] = ['postura', 'piernas', 'superior', 'malasana'];

export function defaultState(): AppState {
  const exercises: Record<string, ExerciseState> = {};
  for (const e of EXERCISES) exercises[e.id] = { enabled: true, dailyTarget: e.initialDailyTarget };
  return {
    version: 1,
    settings: { startHour: 9, endHour: 19, intervalHours: 2, snoozeMinutes: 30 },
    exercises,
    logs: [],
    skipped: [],
    snoozes: [],
    progression: [],
  };
}

/** Fecha local YYYY-MM-DD. */
export function dayKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function parseDayKey(k: string): Date {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

/** Horas de los snacks del día, p. ej. 9, 11, 13, 15, 17, 19. */
export function slotHours(s: Settings): number[] {
  const out: number[] = [];
  for (let h = s.startHour; h <= s.endHour; h += s.intervalHours) out.push(h);
  return out;
}

export function slotTime(date: string, slot: number, s: Settings): Date {
  const d = parseDayKey(date);
  d.setHours(slotHours(s)[slot], 0, 0, 0);
  return d;
}

export function blockForSlot(slot: number): Block {
  return BLOCK_ROTATION[slot % BLOCK_ROTATION.length];
}

export type SlotStatus = 'hecho' | 'salteado' | 'pospuesto' | 'pendiente' | 'proximo';

export function slotStatus(state: AppState, date: string, slot: number, now: Date): SlotStatus {
  if (state.logs.some((l) => l.date === date && l.slot === slot)) return 'hecho';
  if (state.skipped.some((x) => x.date === date && x.slot === slot)) return 'salteado';
  if (state.snoozes.some((x) => x.date === date && x.slot === slot && x.at > now.getTime())) return 'pospuesto';
  return slotTime(date, slot, state.settings) <= now ? 'pendiente' : 'proximo';
}

export function enabledExercises(state: AppState, block: Block): Exercise[] {
  return EXERCISES.filter((e) => e.block === block && state.exercises[e.id]?.enabled);
}

export function doneToday(state: AppState, date: string, exerciseId: string): number {
  let sum = 0;
  for (const l of state.logs) if (l.date === date) for (const s of l.sets) if (s.exerciseId === exerciseId) sum += s.amount;
  return sum;
}

/**
 * Cantidad sugerida para un ejercicio en un snack:
 * lo que falta del objetivo diario, repartido entre los snacks de ese bloque que quedan
 * (incluido este), con tope por serie. Lo salteado se redistribuye solo.
 */
export function suggestedAmount(state: AppState, date: string, slot: number, exerciseId: string): number {
  const ex = EXERCISE_BY_ID[exerciseId];
  const target = state.exercises[exerciseId].dailyTarget;
  const remaining = Math.max(0, target - doneToday(state, date, exerciseId));
  if (remaining === 0) return 0;
  const slots = slotHours(state.settings).map((_, i) => i);
  const block = ex.block;
  const openSlots = slots.filter(
    (i) =>
      blockForSlot(i) === block &&
      i >= slot &&
      !state.logs.some((l) => l.date === date && l.slot === i) &&
      !state.skipped.some((x) => x.date === date && x.slot === i),
  );
  const n = Math.max(1, openSlots.length);
  return Math.min(ex.perSetCap, Math.ceil(remaining / n));
}

/** Racha: días consecutivos (hasta hoy o ayer) con al menos 1 snack hecho. */
export function streak(state: AppState, now: Date): number {
  const days = new Set(state.logs.map((l) => l.date));
  let d = now;
  if (!days.has(dayKey(d))) d = addDays(d, -1);
  let n = 0;
  while (days.has(dayKey(d))) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

/** Semana ISO, p. ej. "2026-W51". */
export function isoWeek(d: Date): string {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((t.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${t.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

/** Lunes (local) de la semana de d. */
export function mondayOf(d: Date): Date {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = r.getDay() || 7;
  return addDays(r, 1 - day);
}

export const MIN_DAYS_MET = 4;

/**
 * Evalúa la semana anterior para un ejercicio.
 * +incremento: ≥4 días con el objetivo cumplido, siempre "pude hablar", técnica limpia y nada "costó".
 * −2 incrementos: 2 o más series sin poder hablar o que costaron.
 * Si no, se mantiene.
 */
export function evaluateExercise(
  logs: SnackLog[],
  exerciseId: string,
  target: number,
  weekStart: Date,
): { to: number; reason: string } {
  const ex = EXERCISE_BY_ID[exerciseId];
  const keys = Array.from({ length: 7 }, (_, i) => dayKey(addDays(weekStart, i)));
  const weekLogs = logs.filter((l) => keys.includes(l.date) && l.sets.some((s) => s.exerciseId === exerciseId));
  const bad = weekLogs.filter((l) => !l.canTalk || l.effort === 'costo').length;
  const regular = weekLogs.filter((l) => l.technique === 'regular').length;
  const daysMet = keys.filter((k) => {
    let sum = 0;
    for (const l of weekLogs) if (l.date === k) for (const s of l.sets) if (s.exerciseId === exerciseId) sum += s.amount;
    return sum >= target;
  }).length;

  if (bad >= 2) {
    const to = Math.max(ex.weeklyIncrement, target - 2 * ex.weeklyIncrement);
    return { to, reason: `${bad} series costaron o sin poder hablar: retrocede` };
  }
  if (bad === 0 && regular === 0 && daysMet >= MIN_DAYS_MET) {
    return { to: target + ex.weeklyIncrement, reason: `${daysMet} días cumplidos con técnica limpia` };
  }
  const why: string[] = [];
  if (daysMet < MIN_DAYS_MET) why.push(`${daysMet}/${MIN_DAYS_MET} días cumplidos`);
  if (regular > 0) why.push(`${regular} series con técnica regular`);
  if (bad === 1) why.push('1 serie costó');
  return { to: target, reason: `se mantiene (${why.join(', ')})` };
}

/** Aplica la progresión semanal una vez por semana nueva. Puro: devuelve un estado nuevo. */
export function applyWeeklyProgression(state: AppState, now: Date): AppState {
  const week = isoWeek(now);
  if (state.lastProgressionWeek === week) return state;
  if (!state.lastProgressionWeek) return { ...state, lastProgressionWeek: week };

  const prevStart = addDays(mondayOf(now), -7);
  const exercises = { ...state.exercises };
  const changes: ProgressionChange[] = [];
  for (const e of EXERCISES) {
    const st = exercises[e.id];
    if (!st?.enabled) continue;
    const r = evaluateExercise(state.logs, e.id, st.dailyTarget, prevStart);
    if (r.to !== st.dailyTarget) {
      changes.push({ week, exerciseId: e.id, from: st.dailyTarget, to: r.to, reason: r.reason });
      exercises[e.id] = { ...st, dailyTarget: r.to };
    }
  }
  return { ...state, exercises, lastProgressionWeek: week, progression: [...changes, ...state.progression] };
}

/** Elimina snoozes vencidos y registros de salteo de días viejos. */
export function prune(state: AppState, now: Date): AppState {
  const today = dayKey(now);
  return {
    ...state,
    snoozes: state.snoozes.filter((s) => s.at > now.getTime() - 6 * 3600_000),
    skipped: state.skipped.filter((s) => s.date >= dayKey(addDays(now, -14)) || s.date === today),
  };
}
