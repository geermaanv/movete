import { Block, EXERCISES, EXERCISE_BY_ID, Exercise } from '../data/exercises';
import { LOOP_HABITS } from '../data/loopHabits';
import { LOOP_HISTORY } from '../data/loopHistory';
import { addDays, addDaysKey, dayKey, isoWeek, mondayOf, parseDayKey, weekDays } from './dates';
import { isSilentSlot } from './experiments';
import type { AppState, ExerciseState, ProgressionChange, Settings, SnackLog } from './types';

export const BLOCK_ROTATION: Block[] = ['postura', 'piernas', 'superior', 'malasana'];

/** Ejercicios activos al empezar. El resto se desbloquea de a uno. */
export const INITIAL_UNLOCKED = ['sentadilla', 'malasana', 'menton'];
export const UNLOCK_ORDER = ['escapulas', 'flexion_pared', 'remo_puerta', 'extension_cadera', 'angeles', 'pectoral_puerta'];
/** Semanas seguidas con ≥5/7 días para desbloquear el siguiente ejercicio. */
export const UNLOCK_WEEKS = 4;
export const WEEK_GOAL = 5;

/** Snack mínimo: cuenta como día cumplido. */
export const MINIMUM: Record<string, number> = { sentadilla: 5, malasana: 30 };

/** Mínimo en viaje de un ejercicio: el del editor o el del catálogo. */
export function minimumOf(state: AppState, exerciseId: string): number | undefined {
  const m = state.exercises[exerciseId]?.min;
  if (m === 0) return undefined; // 0 = sin mínimo (sacado en el editor)
  return m ?? MINIMUM[exerciseId];
}

/** Incremento semanal de un ejercicio: el del editor o el del catálogo. */
export function incrementOf(state: AppState, exerciseId: string): number {
  return state.exercises[exerciseId]?.inc ?? EXERCISE_BY_ID[exerciseId].weeklyIncrement;
}

export function defaultState(): AppState {
  const exercises: Record<string, ExerciseState> = {};
  for (const e of EXERCISES) {
    const unlocked = INITIAL_UNLOCKED.includes(e.id);
    exercises[e.id] = { enabled: unlocked, unlocked, dailyTarget: e.initialDailyTarget };
  }
  return {
    version: 1,
    settings: { startHour: 9, endHour: 19, intervalHours: 1, snoozeMinutes: 30, habitCheckHour: 21 },
    exercises,
    logs: [],
    skipped: [],
    snoozes: [],
    snoozeCount: {},
    progression: [],
    unlockLog: [],
    habits: LOOP_HABITS.map((h) => ({ ...h, days: [...h.days] })),
    settingsVersion: 2,
  };
}

// ---------- Horarios y bloques ----------

/** Horas de los snacks del día, p. ej. 9, 11, 13, 15, 17, 19. */
export function slotHours(s: Settings): number[] {
  const out: number[] = [];
  for (let h = s.startHour; h <= s.endHour; h += Math.max(1, s.intervalHours)) out.push(h);
  return out;
}

export function slotTime(date: string, slot: number, s: Settings): Date {
  const d = parseDayKey(date);
  d.setHours(slotHours(s)[slot] ?? s.startHour, 0, 0, 0);
  return d;
}

export function enabledExercises(state: AppState, block: Block): Exercise[] {
  return EXERCISES.filter((e) => e.block === block && state.exercises[e.id]?.enabled);
}

/** Bloques con al menos un ejercicio activo, en orden de rotación. */
export function activeBlocks(state: AppState): Block[] {
  return BLOCK_ROTATION.filter((b) => enabledExercises(state, b).length > 0);
}

export function blockForSlot(state: AppState, slot: number): Block | null {
  const blocks = activeBlocks(state);
  return blocks.length ? blocks[slot % blocks.length] : null;
}

export function isTravel(state: AppState, date: string): boolean {
  return !!state.settings.travelUntil && date <= state.settings.travelUntil;
}

/** En viaje, un solo snack al día (el segundo horario o el primero). */
export function travelSlot(state: AppState): number {
  return Math.min(1, slotHours(state.settings).length - 1);
}

// ---------- Días cumplidos (hábito, estilo Loop) ----------

const loopDays = new Set([...LOOP_HISTORY.sentadilla, ...LOOP_HISTORY.malasana]);

/** Días con movimiento por ejercicio, combinando movete y el historial de Loop. */
export function exerciseDays(state: AppState, exerciseId: string): Set<string> {
  const out = new Set<string>((LOOP_HISTORY as Record<string, string[]>)[exerciseId] ?? []);
  for (const l of state.logs) if (l.sets.some((s) => s.exerciseId === exerciseId && s.amount > 0)) out.add(l.date);
  return out;
}

/** Un día está cumplido con al menos 1 snack (o un día marcado en Loop). */
export function fulfilledDays(state: AppState): Set<string> {
  const out = new Set(loopDays);
  for (const l of state.logs) out.add(l.date);
  return out;
}

export function snacksOn(state: AppState, date: string): number {
  return state.logs.filter((l) => l.date === date).length;
}

/** Día de reentrada: los dos días anteriores sin movimiento (y hay historial previo). */
export function isReentry(state: AppState, date: string): boolean {
  const f = fulfilledDays(state);
  if (f.size === 0) return false;
  return !f.has(addDaysKey(date, -1)) && !f.has(addDaysKey(date, -2));
}

/** Ayer no hubo movimiento: hoy alcanza con el mínimo para no fallar dos días seguidos. */
export function missedYesterday(state: AppState, date: string): boolean {
  return !fulfilledDays(state).has(addDaysKey(date, -1));
}

// ---------- Objetivos y reparto ----------

export function effectiveTarget(state: AppState, date: string, exerciseId: string): number {
  if (isTravel(state, date)) return minimumOf(state, exerciseId) ?? 0;
  const t = state.exercises[exerciseId].dailyTarget;
  return isReentry(state, date) ? Math.ceil(t / 2) : t;
}

export function doneOn(state: AppState, date: string, exerciseId: string): number {
  let sum = 0;
  for (const l of state.logs) if (l.date === date) for (const s of l.sets) if (s.exerciseId === exerciseId) sum += s.amount;
  return sum;
}

function slotClosed(state: AppState, date: string, slot: number): boolean {
  return (
    state.logs.some((l) => l.date === date && l.slot === slot) ||
    state.skipped.some((x) => x.date === date && x.slot === slot)
  );
}

/**
 * Cantidad sugerida para un ejercicio en un snack: lo que falta del objetivo del día,
 * repartido entre los snacks de su bloque que quedan abiertos (incluido este), con tope por serie.
 * Lo salteado se redistribuye solo.
 */
export function suggestedAmount(state: AppState, date: string, slot: number, exerciseId: string): number {
  const ex = EXERCISE_BY_ID[exerciseId];
  const remaining = Math.max(0, effectiveTarget(state, date, exerciseId) - doneOn(state, date, exerciseId));
  if (remaining === 0) return 0;
  let n = 1;
  if (slot >= 0 && !isTravel(state, date)) {
    n = slotHours(state.settings)
      .map((_, i) => i)
      .filter((i) => i >= slot && blockForSlot(state, i) === ex.block && !slotClosed(state, date, i)).length;
  }
  return Math.min(ex.perSetCap, Math.ceil(remaining / Math.max(1, n)));
}

// ---------- Elegir qué hacer (aviso cada hora) ----------

export interface BlockNeed {
  block: Block;
  items: { exerciseId: string; remaining: number; target: number }[];
  /** Fracción pendiente del bloque (0 = completo, 1 = nada hecho). */
  pending: number;
}

/** Bloques activos con lo que falta hoy, de más atrasado a menos. */
export function blockNeeds(state: AppState, date: string): BlockNeed[] {
  const out: BlockNeed[] = [];
  for (const block of activeBlocks(state)) {
    const items = enabledExercises(state, block).map((e) => {
      const target = effectiveTarget(state, date, e.id);
      return { exerciseId: e.id, target, remaining: Math.max(0, target - doneOn(state, date, e.id)) };
    });
    const tot = items.reduce((a, x) => a + x.target, 0);
    const rem = items.reduce((a, x) => a + x.remaining, 0);
    out.push({ block, items, pending: tot === 0 ? 0 : rem / tot });
  }
  return out.sort((a, b) => b.pending - a.pending);
}

export function dayComplete(state: AppState, date: string): boolean {
  return blockNeeds(state, date).every((b) => b.pending === 0);
}

/** Índice del aviso de la hora actual (el último que ya pasó), o -1 fuera de horario. */
export function currentSlot(state: AppState, now: Date): number {
  const date = dayKey(now);
  let cur = -1;
  slotHours(state.settings).forEach((_, i) => {
    if (slotTime(date, i, state.settings) <= now) cur = i;
  });
  return cur;
}

/** Avisos de hoy que todavía no pasaron (sin contar el actual). */
function remainingSlotsToday(state: AppState, now: Date): number {
  const date = dayKey(now);
  return slotHours(state.settings).filter((_, i) => slotTime(date, i, state.settings) > now).length;
}

/**
 * Cantidad para un ejercicio en un snack elegido: al menos un tercio del objetivo del día
 * (unas 3 tandas por día), o lo que falta repartido en los avisos que quedan, con tope por serie.
 */
export function chosenAmount(state: AppState, date: string, exerciseId: string, now: Date): number {
  const ex = EXERCISE_BY_ID[exerciseId];
  const target = effectiveTarget(state, date, exerciseId);
  const remaining = Math.max(0, target - doneOn(state, date, exerciseId));
  if (remaining === 0) return 0;
  const chunk = Math.ceil(target / 3);
  const spread = Math.ceil(remaining / Math.max(1, remainingSlotsToday(state, now) + 1));
  return Math.min(remaining, ex.perSetCap, Math.max(chunk, spread));
}

/** Avisos seguidos sin respuesta (sin snack, salteo ni posposición), hasta ahora. Las horas "sin aviso" del experimento no cuentan. */
export function ignoredInARow(state: AppState, now: Date): number {
  const date = dayKey(now);
  let n = 0;
  for (let i = currentSlot(state, now); i >= 0; i--) {
    if (isSilentSlot(state, date, i)) continue;
    const answered =
      state.logs.some((l) => l.date === date && l.slot === i) ||
      state.skipped.some((x) => x.date === date && x.slot === i) ||
      state.snoozes.some((x) => x.date === date && x.slot === i);
    if (answered) break;
    n++;
  }
  return n;
}

export const IGNORED_TO_THIN = 3;

export type SlotStatus = 'hecho' | 'salteado' | 'pospuesto' | 'pendiente' | 'proximo';

export function slotStatus(state: AppState, date: string, slot: number, now: Date): SlotStatus {
  if (state.logs.some((l) => l.date === date && l.slot === slot)) return 'hecho';
  if (state.skipped.some((x) => x.date === date && x.slot === slot)) return 'salteado';
  if (state.snoozes.some((x) => x.date === date && x.slot === slot && x.at > now.getTime())) return 'pospuesto';
  return slotTime(date, slot, state.settings) <= now ? 'pendiente' : 'proximo';
}

/** Slots que corresponden a una fecha (en viaje, uno solo). */
export function slotsFor(state: AppState, date: string): number[] {
  if (isTravel(state, date)) return [travelSlot(state)];
  return slotHours(state.settings).map((_, i) => i);
}

// ---------- Semanas y mosaico ----------

export interface WeekSummary {
  monday: string;
  days: string[];
  fulfilled: boolean[];
  /** Días faltantes recuperados con días de ≥3 snacks de la misma semana. */
  recovered: boolean[];
  pieces: number;
  complete: boolean;
}

export const DOUBLE_DAY_SNACKS = 3;

export function weekSummary(state: AppState, monday: Date, now: Date): WeekSummary {
  const f = fulfilledDays(state);
  const days = weekDays(monday);
  const today = dayKey(now);
  const fulfilled = days.map((d) => f.has(d));
  let wildcards = days.filter((d) => snacksOn(state, d) >= DOUBLE_DAY_SNACKS).length;
  const recovered = days.map((d, i) => {
    if (fulfilled[i] || d >= today || wildcards === 0) return false;
    wildcards--;
    return true;
  });
  const pieces = fulfilled.filter(Boolean).length + recovered.filter(Boolean).length;
  return { monday: dayKey(monday), days, fulfilled, recovered, pieces, complete: pieces >= WEEK_GOAL };
}

/** Semanas completas (≥5/7) desde el primer registro. */
export function allWeeks(state: AppState, now: Date): WeekSummary[] {
  const f = [...fulfilledDays(state)].sort();
  if (f.length === 0) return [weekSummary(state, mondayOf(now), now)];
  const out: WeekSummary[] = [];
  for (let m = mondayOf(parseDayKey(f[0])); m <= now; m = addDays(m, 7)) out.push(weekSummary(state, m, now));
  return out;
}

/** Semanas completas consecutivas terminando en la última semana cerrada. */
export function completeWeeksStreak(state: AppState, now: Date): number {
  const weeks = allWeeks(state, now).filter((w) => w.monday < dayKey(mondayOf(now)));
  let n = 0;
  for (let i = weeks.length - 1; i >= 0 && weeks[i].complete; i--) n++;
  return n;
}

// ---------- Fuerza del hábito (estilo Loop) ----------

/**
 * Puntaje 0–100 con promedio exponencial: cada día cumplido suma, cada día sin hacer resta un poco.
 * Vida media de ~2 semanas: un día salteado no destruye el hábito.
 */
export function habitStrength(days: Set<string>, now: Date, lookback = 120): number {
  const alpha = 1 - Math.pow(0.5, 1 / 14);
  let score = 0;
  for (let i = lookback; i >= 0; i--) {
    const d = dayKey(addDays(now, -i));
    if (i === 0 && !days.has(d)) continue; // hoy todavía no cuenta en contra
    score = score * (1 - alpha) + (days.has(d) ? 1 : 0) * alpha;
  }
  return Math.round(score * 100);
}

// ---------- Progresión semanal ----------

export const MIN_DAYS_MET = 4;

/**
 * +incremento: ≥4 días con el objetivo cumplido, siempre "pude hablar", técnica limpia y nada "costó".
 * −2 incrementos: 2 o más series sin poder hablar o que costaron. Si no, se mantiene.
 */
export function evaluateExercise(logs: SnackLog[], exerciseId: string, target: number, weekStart: Date, inc = EXERCISE_BY_ID[exerciseId].weeklyIncrement): { to: number; reason: string } {
  const keys = weekDays(weekStart);
  const weekLogs = logs.filter((l) => keys.includes(l.date) && l.sets.some((s) => s.exerciseId === exerciseId));
  const bad = weekLogs.filter((l) => !l.canTalk || l.effort === 'costo').length;
  const regular = weekLogs.filter((l) => l.technique === 'regular').length;
  const daysMet = keys.filter((k) => {
    let sum = 0;
    for (const l of weekLogs) if (l.date === k) for (const s of l.sets) if (s.exerciseId === exerciseId) sum += s.amount;
    return sum >= target;
  }).length;

  if (bad >= 2) {
    return { to: Math.max(Math.max(1, inc), target - 2 * inc), reason: `${bad} series costaron o sin poder hablar: retrocede` };
  }
  if (bad === 0 && regular === 0 && daysMet >= MIN_DAYS_MET) {
    return { to: target + inc, reason: `${daysMet} días cumplidos con técnica limpia` };
  }
  const why: string[] = [];
  if (daysMet < MIN_DAYS_MET) why.push(`${daysMet}/${MIN_DAYS_MET} días cumplidos`);
  if (regular > 0) why.push(`${regular} series con técnica regular`);
  if (bad === 1) why.push('1 serie costó');
  return { to: target, reason: `se mantiene (${why.join(', ')})` };
}

/** Una vez por semana nueva: progresión y desbloqueo. Puro. */
export function applyWeekly(state: AppState, now: Date): AppState {
  const week = isoWeek(now);
  if (state.lastProgressionWeek === week) return state;
  if (!state.lastProgressionWeek) return { ...state, lastProgressionWeek: week };

  const prevStart = addDays(mondayOf(now), -7);
  const exercises = { ...state.exercises };
  const changes: ProgressionChange[] = [];
  for (const e of EXERCISES) {
    const st = exercises[e.id];
    if (!st?.enabled) continue;
    const r = evaluateExercise(state.logs, e.id, st.dailyTarget, prevStart, incrementOf(state, e.id));
    if (r.to !== st.dailyTarget) {
      changes.push({ week, exerciseId: e.id, from: st.dailyTarget, to: r.to, reason: r.reason });
      exercises[e.id] = { ...st, dailyTarget: r.to };
    }
  }

  // Hábitos numéricos con incremento: suben si la semana pasada se cumplió al menos MIN_DAYS_MET días.
  const prevDays = weekDays(prevStart);
  const habits = state.habits.map((h) => {
    if (h.archived || !h.unit || !h.target || !h.inc) return h;
    const met = prevDays.filter((d) => h.days.includes(d)).length;
    if (met < MIN_DAYS_MET) return h;
    changes.push({ week, exerciseId: `h:${h.id}`, from: h.target, to: h.target + h.inc, reason: `${met} días cumplidos` });
    return { ...h, target: h.target + h.inc };
  });

  let next: AppState = { ...state, exercises, habits, lastProgressionWeek: week, progression: [...changes, ...state.progression] };

  // Desbloqueo: UNLOCK_WEEKS semanas completas seguidas desde el último desbloqueo.
  const lastUnlock = next.unlockLog[0]?.date ?? '0000-00-00';
  const weeks = allWeeks(next, now).filter((w) => w.monday < dayKey(mondayOf(now)) && w.monday >= lastUnlock);
  let streak = 0;
  for (let i = weeks.length - 1; i >= 0 && weeks[i].complete; i--) streak++;
  const nextId = UNLOCK_ORDER.find((id) => !next.exercises[id]?.unlocked);
  if (streak >= UNLOCK_WEEKS && nextId) {
    next = {
      ...next,
      exercises: { ...next.exercises, [nextId]: { ...next.exercises[nextId], unlocked: true, enabled: true } },
      unlockLog: [{ date: dayKey(now), exerciseId: nextId }, ...next.unlockLog],
    };
  }
  return next;
}

/** Activa o desactiva un ejercicio a mano. Si estaba bloqueado, queda desbloqueado (y el conteo de 4 semanas vuelve a empezar). Puro. */
export function setExerciseEnabled(state: AppState, exerciseId: string, enabled: boolean, now: Date): AppState {
  const cur = state.exercises[exerciseId];
  if (!cur) return state;
  const unlockNow = enabled && !cur.unlocked;
  return {
    ...state,
    exercises: { ...state.exercises, [exerciseId]: { ...cur, enabled, unlocked: cur.unlocked || enabled } },
    unlockLog: unlockNow ? [{ date: dayKey(now), exerciseId, manual: true }, ...state.unlockLog] : state.unlockLog,
  };
}

/** Elimina snoozes vencidos y salteos viejos. */
export function prune(state: AppState, now: Date): AppState {
  const limit = dayKey(addDays(now, -14));
  return {
    ...state,
    snoozes: state.snoozes.filter((s) => s.at > now.getTime() - 6 * 3600_000),
    skipped: state.skipped.filter((s) => s.date >= limit),
  };
}

export function newId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}
