/**
 * Análisis de experimentos y tablas de exportación. Puro (recibe eventos y estado).
 * Prueba de permutación: ¿qué tan seguido el azar solo da una diferencia igual o mayor?
 */
import { boardItems, greenShare, markOf } from './board';
import { addDaysKey, dayKey, weekDays, parseDayKey } from './dates';
import type { DecisionPoint, LogEvent } from './events';
import { toCsv } from './events';
import { RESPONSE_WINDOW_MIN, TEMPLATE_BY_ID, rng, weekCondition, weekIndex } from './experiments';
import type { AppState, Experiment, SnackLog } from './types';

export type Verdict = 'faltan_datos' | 'sin_diferencia' | 'corazonada' | 'clara';

export const VERDICT_LABEL: Record<Verdict, string> = {
  faltan_datos: 'Todavía no alcanza',
  sin_diferencia: 'Sin diferencia por ahora',
  corazonada: 'Corazonada',
  clara: 'Diferencia clara',
};

export interface ArmResult {
  label: string;
  n: number; // horas o semanas
  value: number; // tasa (0–1) o promedio
}

export interface ExperimentResult {
  arms: [ArmResult, ArmResult];
  diff: number; // A − B
  p: number | null;
  verdict: Verdict;
  unit: 'horas' | 'pares de semanas';
  /** Detalle de lo que falta o de cómo leerlo. */
  note: string;
  summary: string;
}

/** Hora de inicio de un snack (las de antes de la v1.2 no la tienen: se usa la de guardado). */
export function snackStart(l: SnackLog): number {
  return l.startTs ?? l.ts;
}

export function decisionPoints(events: LogEvent[]): DecisionPoint[] {
  const byKey = new Map<string, DecisionPoint>();
  for (const e of events) if (e.tipo === 'punto_decision') {
    const p = e.datos as unknown as DecisionPoint;
    byKey.set(`${p.date}#${p.slot}`, p); // si se registró dos veces, vale el último
  }
  return [...byKey.values()].sort((a, b) => a.at - b.at);
}

/** Minutos desde la hora prevista hasta el primer snack empezado en la ventana, o null. */
export function minutesToSnack(p: DecisionPoint, logs: SnackLog[], windowMin = RESPONSE_WINDOW_MIN): number | null {
  let best: number | null = null;
  for (const l of logs) {
    const m = (snackStart(l) - p.at) / 60_000;
    if (m >= 0 && m <= windowMin && (best === null || m < best)) best = m;
  }
  return best;
}

/** Diferencia de proporciones con permutación de etiquetas (asignación Bernoulli independiente por hora). */
export function permutationTestBinary(a: number[], b: number[], iterations = 2000, seed = 1): number {
  const all = [...a, ...b];
  const obs = Math.abs(mean(a) - mean(b));
  const r = rng(seed);
  let hits = 0;
  for (let it = 0; it < iterations; it++) {
    // Fisher–Yates parcial: los primeros a.length van a A.
    const arr = all.slice();
    for (let i = 0; i < a.length; i++) {
      const j = i + Math.floor(r() * (arr.length - i));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    const ma = mean(arr.slice(0, a.length));
    const mb = mean(arr.slice(a.length));
    if (Math.abs(ma - mb) >= obs - 1e-12) hits++;
  }
  return (hits + 1) / (iterations + 1);
}

/** Pares de semanas: se invierte el signo de cada par (prueba exacta si hay pocos pares). */
export function pairedSignFlipTest(diffs: number[]): number {
  const n = diffs.length;
  const obs = Math.abs(mean(diffs));
  if (n > 16) {
    const r = rng(7);
    let hits = 0;
    const it = 20000;
    for (let k = 0; k < it; k++) {
      const m = mean(diffs.map((d) => (r() < 0.5 ? -d : d)));
      if (Math.abs(m) >= obs - 1e-12) hits++;
    }
    return (hits + 1) / (it + 1);
  }
  let hits = 0;
  const total = 1 << n;
  for (let mask = 0; mask < total; mask++) {
    const m = mean(diffs.map((d, i) => (mask & (1 << i) ? -d : d)));
    if (Math.abs(m) >= obs - 1e-12) hits++;
  }
  return hits / total;
}

function mean(xs: number[]): number {
  return xs.length ? xs.reduce((a, x) => a + x, 0) / xs.length : 0;
}

function pctTxt(x: number): string {
  return `${Math.round(x * 100)}%`;
}

export function analyzeHourly(exp: Experiment, events: LogEvent[], logs: SnackLog[], now: Date): ExperimentResult {
  const info = TEMPLATE_BY_ID[exp.template];
  const pts = decisionPoints(events).filter((p) => p.expId === exp.id && p.elegible && p.at <= now.getTime() - RESPONSE_WINDOW_MIN * 60_000);
  const y = (p: DecisionPoint) => (minutesToSnack(p, logs) !== null ? 1 : 0);
  const a = pts.filter((p) => p.condicion === 'aviso').map(y);
  const b = pts.filter((p) => p.condicion === 'sin_aviso').map(y);
  const arms: [ArmResult, ArmResult] = [
    { label: info.conditions[0], n: a.length, value: mean(a) },
    { label: info.conditions[1], n: b.length, value: mean(b) },
  ];
  const diff = arms[0].value - arms[1].value;
  const enough = a.length >= info.minPerArm && b.length >= info.minPerArm;
  const p = enough ? permutationTestBinary(a, b, 2000, exp.seed) : null;
  const verdict: Verdict = !enough ? 'faltan_datos' : p! < 0.05 ? 'clara' : Math.abs(diff) >= 0.1 ? 'corazonada' : 'sin_diferencia';
  const note = !enough
    ? `Hacen falta al menos ${info.minPerArm} horas de cada tipo (van ${a.length} y ${b.length}).`
    : `Probabilidad de ver una diferencia así por puro azar: ${Math.round(p! * 100)}%.`;
  const summary = `${info.conditions[0]}: ${pctTxt(arms[0].value)} de las horas con snack (n=${a.length}); ${info.conditions[1]}: ${pctTxt(arms[1].value)} (n=${b.length}). ${VERDICT_LABEL[verdict]}.`;
  return { arms, diff, p, verdict, unit: 'horas', note, summary };
}

/** Promedio diario de casillas en verde (0–1) de una semana; los días sin nada que cuente no entran. */
function weekGreen(state: AppState, days: string[]): number {
  const items = boardItems(state);
  const xs = days.map((d) => greenShare(state, d, items)).filter((x): x is number => x !== null);
  return mean(xs);
}

export interface WeekRow {
  index: number;
  monday: string;
  cond: 0 | 1;
  /** Promedio diario de casillas en verde (0–1). */
  green: number;
  snacks: number;
}

export function experimentWeeks(exp: Experiment, state: AppState, now: Date): WeekRow[] {
  const rows: WeekRow[] = [];
  const last = exp.end ?? '9999-12-31';
  for (let monday = exp.start; ; monday = addDaysKey(monday, 7)) {
    const days = weekDays(parseDayKey(monday));
    const sunday = days[6];
    // Solo semanas terminadas (y dentro del experimento).
    if (parseDayKey(sunday).getTime() + 86400_000 > now.getTime() || monday > last) break;
    rows.push({
      index: weekIndex(exp, monday),
      monday,
      cond: weekCondition(exp, monday),
      green: weekGreen(state, days),
      snacks: state.logs.filter((l) => days.includes(l.date)).length,
    });
  }
  return rows;
}

export function analyzeWeekly(exp: Experiment, state: AppState, now: Date): ExperimentResult {
  const info = TEMPLATE_BY_ID[exp.template];
  const weeks = experimentWeeks(exp, state, now);
  const pairs = new Map<number, { a?: WeekRow; b?: WeekRow }>();
  for (const w of weeks) {
    const k = Math.floor(w.index / 2);
    const e = pairs.get(k) ?? {};
    if (w.cond === 0) e.a = w;
    else e.b = w;
    pairs.set(k, e);
  }
  const complete = [...pairs.values()].filter((x) => x.a && x.b) as { a: WeekRow; b: WeekRow }[];
  const a = complete.map((x) => x.a.green);
  const b = complete.map((x) => x.b.green);
  const arms: [ArmResult, ArmResult] = [
    { label: info.conditions[0], n: a.length, value: mean(a) },
    { label: info.conditions[1], n: b.length, value: mean(b) },
  ];
  const diff = arms[0].value - arms[1].value;
  const n = complete.length;
  const enough = n >= info.minPerArm;
  const p = enough ? pairedSignFlipTest(complete.map((x) => x.a.green - x.b.green)) : null;
  const verdict: Verdict = !enough ? 'faltan_datos' : p! < 0.05 ? 'clara' : Math.abs(diff) >= 0.1 ? 'corazonada' : 'sin_diferencia';
  const note = !enough
    ? `Hacen falta al menos ${info.minPerArm} pares de semanas (van ${n}). Para llegar a "diferencia clara" hacen falta 6 pares o más.`
    : n < 6
      ? `Con ${n} pares el azar no se puede descartar del todo: "diferencia clara" necesita 6 pares o más.`
      : `Probabilidad de ver una diferencia así por puro azar: ${Math.round(p! * 100)}%.`;
  const summary = `${info.conditions[0]}: ${pctTxt(arms[0].value)} en verde por día; ${info.conditions[1]}: ${pctTxt(arms[1].value)} (${n} pares). ${VERDICT_LABEL[verdict]}.`;
  return { arms, diff, p, verdict, unit: 'pares de semanas', note, summary };
}

export function analyze(exp: Experiment, state: AppState, events: LogEvent[], now: Date): ExperimentResult {
  return exp.kind === 'por_hora' ? analyzeHourly(exp, events, state.logs, now) : analyzeWeekly(exp, state, now);
}

// ---------- Tablas para exportar ----------

export function decisionPointsCsv(events: LogEvent[], logs: SnackLog[]): string {
  const responses = new Map<string, { accion: string; demoraSeg: number }>();
  for (const e of events) if (e.tipo === 'aviso_respuesta' && !e.datos.pospuesto) {
    const k = `${e.datos.date}#${e.datos.slot}`;
    if (!responses.has(k)) responses.set(k, { accion: String(e.datos.accion), demoraSeg: Number(e.datos.demoraSeg) });
  }
  const rows = decisionPoints(events).map((p) => {
    const r = responses.get(`${p.date}#${p.slot}`);
    const m = minutesToSnack(p, logs);
    return [
      p.date, p.slot, p.hour, new Date(p.at).toISOString(), p.elegible ? 1 : 0, p.motivo, p.expId ?? '', p.condicion ?? '', p.prob ?? '',
      p.avisado ? 1 : 0, p.ignoradosSeguidos, r?.accion ?? '', r?.demoraSeg ?? '', m !== null ? 1 : 0, m !== null ? Math.round(m) : '',
    ];
  });
  return toCsv(
    ['dia', 'slot', 'hora', 'prevista_utc', 'elegible', 'motivo', 'experimento', 'condicion', 'prob_sin_aviso', 'avisado', 'ignorados_seguidos', 'respuesta', 'demora_seg', 'snack_30min', 'min_hasta_snack'],
    rows,
  );
}

export function snacksCsv(logs: SnackLog[]): string {
  const rows = logs.map((l) => [
    l.id, l.date, l.slot, l.startTs ? new Date(l.startTs).toISOString() : '', new Date(l.ts).toISOString(),
    l.startTs ? Math.round((l.ts - l.startTs) / 1000) : '', l.source ?? '', l.context ?? '', l.block,
    l.sets.map((s) => `${s.exerciseId}:${s.amount}`).join(' '), l.canTalk ? 1 : 0, l.technique, l.effort,
  ]);
  return toCsv(['id', 'dia', 'slot', 'inicio_utc', 'fin_utc', 'duracion_seg', 'origen', 'contexto', 'bloque', 'series', 'pudo_hablar', 'tecnica', 'esfuerzo'], rows);
}

export function eventsJsonl(events: LogEvent[]): string {
  return events.map((e) => JSON.stringify(e)).join('\n') + '\n';
}

/** Una fila por día y casilla marcada (último año; de hoy van también las vacías). */
export function boardCsv(state: AppState, now: Date, maxDays = 365): string {
  const items = boardItems(state);
  const today = dayKey(now);
  const rows: unknown[][] = [];
  for (let i = maxDays; i >= 0; i--) {
    const d = addDaysKey(today, -i);
    for (const it of items) {
      const m = markOf(state, it, d);
      if (m === '' && i > 0) continue;
      rows.push([d, it.id, it.label, it.kind, m || 'vacio']);
    }
  }
  return toCsv(['dia', 'casilla', 'nombre', 'tipo', 'estado'], rows);
}
