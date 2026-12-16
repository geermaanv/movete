/**
 * Tablero de hoy (v1.3): una casilla por ejercicio activo y por hábito.
 * Cada casilla es binaria, estilo Loop: vacío → hecho → no → salteado → vacío.
 * Puro: sin React ni almacenamiento.
 *
 * "Hecho" no se guarda aparte: en los ejercicios es un snack del día con ese ejercicio
 * (así la progresión y el mosaico siguen funcionando); en los hábitos, el día en Habit.days.
 */
import { EXERCISES, EXERCISE_BY_ID } from '../data/exercises';
import { LOOP_HISTORY } from '../data/loopHistory';
import { addDaysKey } from './dates';
import { isTravel, minimumOf, newId } from './plan';
import type { AppState, Mark, SnackLog, StoredMark } from './types';

export type { Mark };

export interface BoardItem {
  id: string; // "ex:sentadilla" o "h:<id del hábito>"
  kind: 'ejercicio' | 'habito';
  refId: string;
  label: string;
}

export const NEXT_MARK: Record<Mark, Mark> = { '': 'ok', ok: 'no', no: 'skip', skip: '' };
export const MARK_LABEL: Record<Mark, string> = { '': 'Sin marcar', ok: 'Hecho', no: 'No', skip: 'Salteado' };

export function exItemId(exerciseId: string): string {
  return `ex:${exerciseId}`;
}

export function habitItemId(habitId: string): string {
  return `h:${habitId}`;
}

/** Casillas del tablero: en el orden del editor (v1.5); si no hay, ejercicios activos primero y después hábitos. */
export function boardItems(state: AppState): BoardItem[] {
  const ex: BoardItem[] = EXERCISES.filter((e) => state.exercises[e.id]?.enabled).map((e) => ({
    id: exItemId(e.id),
    kind: 'ejercicio',
    refId: e.id,
    label: state.exercises[e.id]?.label || e.short,
  }));
  const hb: BoardItem[] = state.habits
    .filter((h) => !h.archived)
    .map((h) => ({ id: habitItemId(h.id), kind: 'habito', refId: h.id, label: h.name }));
  const all = [...ex, ...hb];
  const order = state.order;
  if (!order?.length) return all;
  const pos = new Map(order.map((id, i) => [id, i]));
  return all
    .map((it, i) => ({ it, k: pos.get(it.id) ?? order.length + i }))
    .sort((a, b) => a.k - b.k)
    .map((x) => x.it);
}

export function itemById(state: AppState, id: string): BoardItem | undefined {
  return boardItems(state).find((x) => x.id === id);
}

/** Objetivo del ejercicio en el tablero: el del día (en viaje, el mínimo). Sin mitad de "reentrada". */
export function boardTarget(state: AppState, date: string, exerciseId: string): number {
  const full = state.exercises[exerciseId]?.dailyTarget ?? EXERCISE_BY_ID[exerciseId].initialDailyTarget;
  return isTravel(state, date) ? (minimumOf(state, exerciseId) ?? full) : full;
}

/** Cantidad de la casilla: el objetivo del ejercicio. Los hábitos sí/no no llevan (el nombre dice qué es cumplir). */
export function itemSub(state: AppState, item: BoardItem, date: string): string {
  if (item.kind === 'habito') {
    const h = state.habits.find((x) => x.id === item.refId);
    if (!h?.unit || !h.target) return '';
    const n = h.min !== undefined && isTravel(state, date) ? h.min : h.target;
    return `${n} ${h.unit}`;
  }
  const ex = EXERCISE_BY_ID[item.refId];
  const t = boardTarget(state, date, item.refId);
  return ex.unit === 'seg' ? `${t} s${ex.perSide ? ' por lado' : ''}` : `${t}${ex.perSide ? ' por lado' : ''}`;
}

/** ¿Hecho según datos editables (días del hábito o snacks)? */
function okFromUser(state: AppState, item: BoardItem, date: string): boolean {
  if (item.kind === 'habito') return !!state.habits.find((h) => h.id === item.refId)?.days.includes(date);
  return state.logs.some((l) => l.date === date && l.sets.some((s) => s.exerciseId === item.refId && s.amount > 0));
}

/** Días de ejercicios importados de Loop (no se pueden borrar: se tapan con una marca). */
function okFromLoop(item: BoardItem, date: string): boolean {
  return item.kind === 'ejercicio' && ((LOOP_HISTORY as Record<string, string[]>)[item.refId] ?? []).includes(date);
}

function okFromData(state: AppState, item: BoardItem, date: string): boolean {
  return okFromUser(state, item, date) || okFromLoop(item, date);
}

/** Lo editable manda (p. ej. un día marcado desde Hábitos); la marca guardada tapa lo importado. */
export function markOf(state: AppState, item: BoardItem, date: string): Mark {
  if (okFromUser(state, item, date)) return 'ok';
  const stored = state.marks?.[item.id]?.[date];
  if (stored === 'vacio') return '';
  if (stored === 'no' || stored === 'skip') return stored;
  return okFromLoop(item, date) ? 'ok' : '';
}

function withStored(state: AppState, itemId: string, date: string, m: StoredMark | null): AppState {
  const marks = { ...(state.marks ?? {}) };
  const row = { ...(marks[itemId] ?? {}) };
  if (m) row[date] = m;
  else delete row[date];
  if (Object.keys(row).length) marks[itemId] = row;
  else delete marks[itemId];
  return { ...state, marks };
}

/** Saca el ejercicio de los snacks del día (si un snack queda vacío, se borra). */
function removeExerciseOn(logs: SnackLog[], exerciseId: string, date: string): SnackLog[] {
  const out: SnackLog[] = [];
  for (const l of logs) {
    if (l.date !== date || !l.sets.some((s) => s.exerciseId === exerciseId)) {
      out.push(l);
      continue;
    }
    const sets = l.sets.filter((s) => s.exerciseId !== exerciseId);
    if (sets.length) out.push({ ...l, sets });
  }
  return out;
}

/** Pone una casilla en un estado. Puro. */
export function setMark(state: AppState, item: BoardItem, date: string, mark: Mark, now = new Date()): AppState {
  let next = state;
  // 1) Datos de "hecho".
  if (item.kind === 'habito') {
    next = {
      ...next,
      habits: next.habits.map((h) => {
        if (h.id !== item.refId) return h;
        const has = h.days.includes(date);
        if (mark === 'ok' && !has) return { ...h, days: [...h.days, date].sort() };
        if (mark !== 'ok' && has) return { ...h, days: h.days.filter((d) => d !== date) };
        return h;
      }),
    };
  } else {
    const exId = item.refId;
    const has = next.logs.some((l) => l.date === date && l.sets.some((s) => s.exerciseId === exId && s.amount > 0));
    if (mark === 'ok' && !has) {
      const ex = EXERCISE_BY_ID[exId];
      const log: SnackLog = {
        id: newId(),
        ts: now.getTime(),
        source: 'tablero',
        date,
        slot: -1,
        block: ex.block,
        sets: [{ exerciseId: exId, amount: boardTarget(next, date, exId) }],
        canTalk: true,
        technique: 'limpia',
        effort: 'justo',
      };
      next = { ...next, logs: [...next.logs, log] };
    } else if (mark !== 'ok' && has) {
      next = { ...next, logs: removeExerciseOn(next.logs, exId, date) };
    }
  }
  // 2) Marca guardada.
  if (mark === 'no' || mark === 'skip') return withStored(next, item.id, date, mark);
  next = withStored(next, item.id, date, null);
  // Días importados de Loop no se pueden borrar: "vacío" forzado.
  if (mark === '' && okFromData(next, item, date)) next = withStored(next, item.id, date, 'vacio');
  return next;
}

/** Días en verde de una casilla, sin recorrer el calendario: candidatos de los datos, filtrados por la marca. */
export function okDays(state: AppState, item: BoardItem): Set<string> {
  const cand = new Set<string>();
  if (item.kind === 'habito') for (const d of state.habits.find((h) => h.id === item.refId)?.days ?? []) cand.add(d);
  else {
    for (const l of state.logs) if (l.sets.some((s) => s.exerciseId === item.refId && s.amount > 0)) cand.add(l.date);
    for (const d of (LOOP_HISTORY as Record<string, string[]>)[item.refId] ?? []) cand.add(d);
  }
  const out = new Set<string>();
  for (const d of cand) if (markOf(state, item, d) === 'ok') out.add(d);
  return out;
}

/**
 * Cómo viene en el año: veces en verde desde el 1 de enero y % sobre los días que cuentan
 * (los salteados no cuentan; hoy cuenta solo si ya está marcado).
 */
export function yearStat(state: AppState, item: BoardItem, today: string): { pct: number; n: number } {
  const jan1 = `${today.slice(0, 4)}-01-01`;
  let n = 0;
  for (const d of okDays(state, item)) if (d >= jan1 && d <= today) n++;
  let days = Math.round((Date.UTC(+today.slice(0, 4), +today.slice(5, 7) - 1, +today.slice(8, 10)) - Date.UTC(+today.slice(0, 4), 0, 1)) / 864e5) + 1;
  for (const [d, m] of Object.entries(state.marks?.[item.id] ?? {})) if (m === 'skip' && d >= jan1 && d <= today) days--;
  if (markOf(state, item, today) === '') days--;
  return { pct: days > 0 ? Math.round((100 * n) / days) : 0, n };
}

/** Texto de abajo de la casilla: "21 / 87% - 64" (cantidad / % del año - veces del año). */
export function tileText(state: AppState, item: BoardItem, today: string): string {
  const y = yearStat(state, item, today);
  return [itemSub(state, item, today), `${y.pct}% - ${y.n}`].filter(Boolean).join(' / ');
}

export interface DayBoard {
  date: string;
  marks: Mark[];
  ok: number;
  /** Casillas que cuentan (las salteadas no). */
  counted: number;
  empty: number;
  /** Todo lo que cuenta en verde. */
  allGreen: boolean;
  /** Nada sin marcar. */
  closed: boolean;
}

export function dayBoard(state: AppState, date: string, items = boardItems(state)): DayBoard {
  const marks = items.map((it) => markOf(state, it, date));
  const ok = marks.filter((m) => m === 'ok').length;
  const counted = marks.filter((m) => m !== 'skip').length;
  const empty = marks.filter((m) => m === '').length;
  return { date, marks, ok, counted, empty, allGreen: counted > 0 && ok === counted, closed: empty === 0 };
}

/** Fracción en verde de un día (0–1), o null si no hay nada que cuente. */
export function greenShare(state: AppState, date: string, items = boardItems(state)): number | null {
  const b = dayBoard(state, date, items);
  return b.counted ? b.ok / b.counted : null;
}

/** Días todo en verde entre los últimos n (incluido hoy). Sin rachas: un día no rompe nada. */
export function allGreenDays(state: AppState, today: string, n = 30): number {
  const items = boardItems(state);
  let c = 0;
  for (let i = 0; i < n; i++) if (dayBoard(state, addDaysKey(today, -i), items).allGreen) c++;
  return c;
}

/**
 * Puntaje estilo Loop (0–100), frecuencia diaria: m = 0,5^(1/13); puntaje = previo·m + hecho·(1−m).
 * Los días salteados no mueven el puntaje; hoy sin marcar no cuenta en contra.
 */
export function loopScore(state: AppState, item: BoardItem, today: string, lookback = 400): number {
  const m = Math.pow(0.5, 1 / 13);
  let score = 0;
  for (let i = lookback; i >= 0; i--) {
    const d = addDaysKey(today, -i);
    const mk = markOf(state, item, d);
    if (mk === 'skip' || (i === 0 && mk === '')) continue;
    score = score * m + (mk === 'ok' ? 1 - m : 0);
  }
  return Math.round(score * 100);
}

export interface ItemStats {
  score: number;
  last30: number;
  total: number;
  first?: string;
  /** Mejor día de la semana (0 = domingo) y su tasa, con ≥ 4 semanas de datos. */
  bestWeekday?: { day: number; rate: number; overall: number };
}

export function itemStats(state: AppState, item: BoardItem, today: string): ItemStats {
  const okDays: string[] = [];
  for (let i = 0; i < 800; i++) {
    const d = addDaysKey(today, -i);
    if (markOf(state, item, d) === 'ok') okDays.push(d);
  }
  okDays.sort();
  const last30 = okDays.filter((d) => d > addDaysKey(today, -30)).length;
  const out: ItemStats = { score: loopScore(state, item, today), last30, total: okDays.length, first: okDays[0] };
  // Dato tuyo: qué día de la semana te sale más, en los últimos 120 días (o desde el primero).
  const from = okDays[0] && okDays[0] > addDaysKey(today, -120) ? okDays[0] : addDaysKey(today, -120);
  const span: string[] = [];
  for (let d = from; d < today; d = addDaysKey(d, 1)) span.push(d);
  if (span.length >= 28 && okDays.length >= 8) {
    const set = new Set(okDays);
    const by = Array.from({ length: 7 }, () => ({ n: 0, ok: 0 }));
    for (const d of span) {
      const w = new Date(`${d}T12:00:00`).getDay();
      by[w].n++;
      if (set.has(d)) by[w].ok++;
    }
    let best = 0;
    for (let w = 1; w < 7; w++) if (by[w].ok / Math.max(1, by[w].n) > by[best].ok / Math.max(1, by[best].n)) best = w;
    const overall = span.filter((d) => set.has(d)).length / span.length;
    out.bestWeekday = { day: best, rate: by[best].ok / Math.max(1, by[best].n), overall };
  }
  return out;
}

/** Filas del tablero (3 columnas). */
export function boardRows(n: number): number {
  return Math.max(1, Math.ceil(n / 3));
}
