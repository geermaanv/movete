/**
 * Laboratorio: experimentos N-de-1 sobre la motivación (nunca sobre carga ni progresión).
 * Puro: sin React ni almacenamiento, para poder testearlo.
 */
import { addDaysKey, dayKey, isoWeek, mondayOf, parseDayKey } from './dates';
import type { AppState, Experiment, ExperimentKind, ExperimentTemplate } from './types';

export interface TemplateInfo {
  template: ExperimentTemplate;
  kind: ExperimentKind;
  title: string;
  question: string;
  conditions: [string, string]; // [A, B]
  metric: string;
  defaultHypothesis: string;
  /** Datos mínimos por condición antes de mostrar una conclusión. */
  minPerArm: number;
  /** Plantillas de la v1.2 (avisos por hora): ya no se ofrecen, se conservan para leer lo cerrado. */
  retired?: boolean;
}

export const TEMPLATES: TemplateInfo[] = [
  {
    template: 'aviso',
    kind: 'por_hora',
    title: '¿El aviso te mueve?',
    question: '¿Hacés más snacks cuando llega el aviso que cuando no llega?',
    conditions: ['con aviso', 'sin aviso'],
    metric: 'Snack empezado dentro de los 30 min de la hora (venga de donde venga)',
    defaultHypothesis: 'Con aviso hago bastante más snacks que sin aviso.',
    minPerArm: 20,
    retired: true,
  },
  {
    template: 'intervalo',
    kind: 'semanal',
    title: '¿Cada 1 hora o cada 2?',
    question: '¿Con avisos cada 2 horas cumplís igual que cada 1 hora?',
    conditions: ['cada 1 h', 'cada 2 h'],
    metric: 'Días cumplidos por semana (y snacks por día)',
    defaultHypothesis: 'Cada 2 horas cumplo los mismos días, con menos molestia.',
    minPerArm: 3,
    retired: true,
  },
  {
    template: 'noche',
    kind: 'semanal',
    title: '¿El aviso de la noche ayuda?',
    question: '¿Las semanas con aviso a la noche tenés más casillas en verde que las semanas sin aviso?',
    conditions: ['con aviso de la noche', 'sin aviso'],
    metric: 'Porcentaje de casillas en verde por día (las salteadas no cuentan)',
    defaultHypothesis: 'Con el aviso de la noche tengo más casillas en verde.',
    minPerArm: 3,
  },
  {
    template: 'mosaico',
    kind: 'semanal',
    title: '¿El mosaico suma?',
    question: '¿Cumplís más días las semanas en que ves el mosaico?',
    conditions: ['mosaico visible', 'mosaico oculto hasta el domingo'],
    metric: 'Porcentaje de casillas en verde por día (las salteadas no cuentan)',
    defaultHypothesis: 'Con el mosaico visible cumplo más días.',
    minPerArm: 3,
  },
];

/** Las que se pueden empezar hoy. */
export const OPEN_TEMPLATES = (): TemplateInfo[] => TEMPLATES.filter((t) => !t.retired);

export const TEMPLATE_BY_ID = Object.fromEntries(TEMPLATES.map((t) => [t.template, t])) as Record<ExperimentTemplate, TemplateInfo>;

/** Días de línea de base recomendados antes del primer experimento. */
export const BASELINE_DAYS = 14;
/** Probabilidad de no avisar en el experimento por hora. */
export const DEFAULT_P_SILENT = 0.3;
/** Ventana para contar un snack como respuesta a una hora. */
export const RESPONSE_WINDOW_MIN = 30;

// ---------- Azar reproducible ----------

/** FNV-1a 32 bits → [0, 1). */
export function unitHash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) / 4294967296;
}

/** Generador pseudoaleatorio con semilla (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Experimentos activos ----------

export function activeExperiments(state: AppState, date?: string): Experiment[] {
  return (state.experiments ?? []).filter((e) => e.status === 'activo' && (!date || date >= e.start));
}

export function activeOfKind(state: AppState, kind: ExperimentKind): Experiment | undefined {
  return (state.experiments ?? []).find((e) => e.status === 'activo' && e.kind === kind);
}

export function activeIds(state: AppState): string {
  return activeExperiments(state)
    .map((e) => e.id)
    .join(',');
}

/** Condición de una hora en el experimento por hora (elegibilidad aparte). */
export function hourCondition(exp: Experiment, date: string, slot: number): 'aviso' | 'sin_aviso' {
  return unitHash(`${exp.seed}|${date}|${slot}`) < (exp.pSilent ?? DEFAULT_P_SILENT) ? 'sin_aviso' : 'aviso';
}

/** ¿Esa hora tocó "sin aviso"? (para no contarla como aviso ignorado). */
export function isSilentSlot(state: AppState, date: string, slot: number): boolean {
  const exp = activeOfKind(state, 'por_hora');
  if (!exp || date < exp.start) return false;
  return hourCondition(exp, date, slot) === 'sin_aviso';
}

/**
 * Semanales: semanas de a pares desde el inicio; dentro de cada par, el orden A/B se sortea.
 * Así cada par tiene una semana de cada condición y se compara dentro del par.
 */
export function weekIndex(exp: Experiment, date: string): number {
  const start = parseDayKey(exp.start).getTime();
  const monday = mondayOf(parseDayKey(date)).getTime();
  return Math.round((monday - start) / (7 * 86400_000));
}

export function weekCondition(exp: Experiment, date: string): 0 | 1 {
  const i = weekIndex(exp, date);
  const pair = Math.floor(i / 2);
  const firstIsA = unitHash(`${exp.seed}|par${pair}`) < 0.5;
  const isFirst = i % 2 === 0;
  return (isFirst === firstIsA ? 0 : 1) as 0 | 1;
}

export function mosaicHidden(state: AppState, now: Date): boolean {
  const exp = activeOfKind(state, 'semanal');
  const date = dayKey(now);
  if (!exp || exp.template !== 'mosaico' || date < exp.start) return false;
  return weekCondition(exp, date) === 1 && now.getDay() !== 0; // el domingo se revela
}

/** Ajusta el intervalo de la semana si hay un experimento de intervalo activo. Puro. */
export function applyExperimentWeek(state: AppState, now: Date): AppState {
  const exp = activeOfKind(state, 'semanal');
  const date = dayKey(now);
  if (!exp || exp.template !== 'intervalo' || date < exp.start) return state;
  const want = weekCondition(exp, date) === 0 ? 1 : 2;
  if (state.settings.intervalHours === want) return state;
  return { ...state, settings: { ...state.settings, intervalHours: want } };
}

export function newExperiment(template: ExperimentTemplate, hypothesis: string, now: Date, id: string): Experiment {
  const info = TEMPLATE_BY_ID[template];
  const today = dayKey(now);
  // Los semanales arrancan el lunes que viene (o hoy si es lunes): semanas enteras.
  const monday = dayKey(mondayOf(now));
  const start = info.kind === 'semanal' ? (monday === today ? today : addDaysKey(monday, 7)) : today;
  return {
    id,
    template,
    kind: info.kind,
    hypothesis: hypothesis.trim(),
    createdAt: now.getTime(),
    start,
    seed: Math.floor(Math.random() * 2 ** 31),
    pSilent: info.kind === 'por_hora' ? DEFAULT_P_SILENT : undefined,
    status: 'activo',
  };
}

export function startExperiment(state: AppState, exp: Experiment): AppState {
  const savedInterval = exp.template === 'intervalo' ? state.settings.intervalHours : undefined;
  return { ...state, experiments: [{ ...exp, savedInterval }, ...(state.experiments ?? [])] };
}

export function closeExperiment(state: AppState, id: string, now: Date, decision: Experiment['decision'], result: string): AppState {
  const exp = (state.experiments ?? []).find((e) => e.id === id);
  if (!exp) return state;
  let settings = state.settings;
  // Al cerrar "intervalo" se adopta la condición ganadora o se vuelve al valor anterior.
  if (exp.template === 'intervalo' && exp.savedInterval) settings = { ...settings, intervalHours: exp.savedInterval };
  return {
    ...state,
    settings,
    experiments: (state.experiments ?? []).map((e) => (e.id === id ? { ...e, status: 'cerrado', end: dayKey(now), decision, result } : e)),
  };
}

export function weekLabel(date: string): string {
  return isoWeek(parseDayKey(date));
}

/** v1.3: los experimentos sobre avisos por hora o intervalo ya no aplican; se cierran solos. Puro. */
export function retireLegacyExperiments(state: AppState, now: Date): AppState {
  const legacy = (state.experiments ?? []).filter((e) => e.status === 'activo' && TEMPLATE_BY_ID[e.template]?.retired);
  let next = state;
  for (const e of legacy) {
    next = closeExperiment(next, e.id, now, 'repetir', 'Cerrado solo en la v1.3: los avisos por hora se reemplazaron por el aviso de la noche.');
  }
  return next;
}
