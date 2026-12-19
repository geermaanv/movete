/**
 * Corazón verde del día (2.1): marca UNA tarjeta de hábito por día para que llame la atención, y un aviso opcional
 * por día (9:00) con el dato. Reemplaza a la propuesta del plan, que se volvía obvia a los 3 días. Puro.
 * Criterio (decidido en el prototipo): el hábito se hace bien ese día de la semana (>= 40% de las últimas 12 semanas)
 * y hace 3 días o más que no se hace. Solo mira días anteriores a `fecha`: marcar hoy no cambia el corazón de hoy.
 * Es un dato para tener presente, no una tarea: sin "te falta" ni "pendiente".
 */
import { boardItems, markOf } from './board';
import { addDaysKey } from './dates';
import { type Estado2, resumenDelDia, rolesDelDia } from './estado2';
import { unitHash } from './experiments';
import type { AppState, PlanAvisos } from './types';

export const HORA_AVISO = 9;
export const SEMANAS = 12;
export const UMBRAL_TASA = 40;
export const MIN_DIAS = 3;
/** Días ignorados seguidos que apagan el aviso. */
export const MAX_IGNORADOS = 7;
const MAX_MIRADA = 60;

export const DIAS_SEMANA = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
export const diaSemana = (fecha: string): number => new Date(fecha + 'T12:00:00Z').getUTCDay();

export interface Corazon {
  id: string;
  nombre: string;
  /** Días desde la última vez que se hizo, contando hasta el día anterior a `fecha`. */
  desde: number;
  /** % de las últimas 12 semanas en que se hizo ese día de la semana. */
  tasa: number;
  /** Día de la semana (0 = domingo). */
  dia: number;
}

/** Hábito con corazón en `fecha`, o null si ninguno cumple. Determinista: el mismo día da el mismo hábito. */
export function corazonDelDia(state: AppState, e: Estado2, fecha: string): Corazon | null {
  const items = new Map(boardItems({ ...state, order: undefined }).map((i) => [i.id, i]));
  const roles = rolesDelDia(e, fecha);
  const w = diaSemana(fecha);
  const cands: Corazon[] = [];
  for (const h of e.habitos) {
    const it = items.get(h.id);
    if (!it || (roles[h.id] !== 'foco' && roles[h.id] !== 'extra') || h.estado === 'dato') continue;
    let hechos = 0;
    for (let k = 1; k <= SEMANAS; k++) if (markOf(state, it, addDaysKey(fecha, -7 * k)) === 'ok') hechos++;
    const tasa = Math.round((100 * hechos) / SEMANAS);
    if (tasa < UMBRAL_TASA) continue;
    let desde = MAX_MIRADA;
    for (let i = 1; i <= MAX_MIRADA; i++) if (markOf(state, it, addDaysKey(fecha, -i)) === 'ok') { desde = i; break; }
    if (desde >= MIN_DIAS) cands.push({ id: h.id, nombre: h.nombre, desde, tasa, dia: w });
  }
  if (!cands.length) return null;
  return cands[Math.floor(unitHash(fecha) * cands.length)];
}

/** Línea de dato de la tarjeta. Los focos (tarjeta grande) suman el % del día de la semana. */
export function textoTarjeta(c: Corazon, grande: boolean): string {
  const hace = c.desde >= MAX_MIRADA ? 'hace más de 2 meses' : `hace ${c.desde} días`;
  return grande ? `${hace} · ${c.tasa}% los ${DIAS_SEMANA[c.dia].toLowerCase()}s` : hace;
}

/** Texto del aviso: es el dato. */
export function textoAviso(c: Corazon): { title: string; body: string } {
  const hace = c.desde >= MAX_MIRADA ? 'Hace más de 2 meses' : `Hace ${c.desde} días`;
  return { title: `♥ ${c.nombre}`, body: `${hace}. Tus ${DIAS_SEMANA[c.dia].toLowerCase()}s: ${c.tasa}%.` };
}

// ---------- Aviso opcional (un aviso por día, 9:00) ----------

const nuevo = (hoy: string): PlanAvisos => ({ activo: true, ignorados: 0, tocados: [], procesado: addDaysKey(hoy, -1) });

/** Por defecto el aviso está activo; se apaga con el interruptor de Ajustes o solo tras 7 días ignorados. */
export const avisoActivo = (state: AppState): boolean => state.planAvisos?.activo ?? true;

export function activarAviso(state: AppState, activo: boolean, hoy: string): AppState {
  const a = state.planAvisos ?? nuevo(hoy);
  return { ...state, planAvisos: { ...a, activo, ignorados: 0, procesado: addDaysKey(hoy, -1) } };
}

/** Tocar el aviso reinicia la cuenta. */
export function registrarToque(state: AppState, fecha: string, hoy: string): AppState {
  const a = state.planAvisos ?? nuevo(hoy);
  return { ...state, planAvisos: { ...a, ignorados: 0, tocados: [...a.tocados.filter((x) => x !== fecha), fecha].slice(-30) } };
}

/**
 * Cuenta los días ya cerrados (hasta ayer) en que el aviso salió y se ignoró: había corazón, no se marcó ningún
 * hábito y no se tocó el aviso. Un día con algún hábito marcado o con un toque reinicia la cuenta; un día sin
 * corazón no cuenta ni reinicia. Con 7 seguidos el aviso se apaga solo.
 */
export function procesarAviso(state: AppState, e: Estado2, hoy: string): AppState {
  const a = state.planAvisos ?? nuevo(hoy);
  if (!a.activo) return state.planAvisos ? { ...state, planAvisos: { ...a, procesado: addDaysKey(hoy, -1) } } : state;
  const ayer = addDaysKey(hoy, -1);
  const ultimo = typeof a.procesado === 'string' ? a.procesado : ayer;
  let ignorados = a.ignorados;
  let activo = true;
  for (let d = addDaysKey(ultimo, 1), n = 0; d <= ayer && n < 30; d = addDaysKey(d, 1), n++) {
    if (a.tocados.includes(d) || resumenDelDia(state, e, d).hechos > 0) ignorados = 0;
    else if (corazonDelDia(state, e, d)) ignorados++;
    if (ignorados >= MAX_IGNORADOS) { activo = false; ignorados = 0; break; }
  }
  return { ...state, planAvisos: { ...a, activo, ignorados, procesado: ayer } };
}
