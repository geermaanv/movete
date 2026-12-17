/**
 * Plan del día (2.1): propuesta para llegar a verde armada con lo que más se hace cada día de la semana,
 * y avisos opcionales (9:00 y 18:00). Puro.
 * Es un camino probable, no una tarea: cualquier combinación de 5 puntos sirve. El día de la semana describe,
 * pero no predice mejor que el promedio (ver docs/prototipos/v2.0-estrellas/README.md), así que el texto no promete nada.
 */
import { boardItems, markOf } from './board';
import { addDaysKey } from './dates';
import { esDiaBueno } from './dia';
import { type Estado2, resumenDelDia, rolesDelDia } from './estado2';
import type { AppState, PlanAvisos } from './types';

export const HORAS_AVISO = [9, 18];
/** Semanas de historial que mira el plan. */
export const SEMANAS = 12;
/** Debajo de este % de días buenos, el día se considera tranquilo y la propuesta es suave (apunta a amarillo). */
export const UMBRAL_SUAVE = 40;
const MIN_MUESTRAS = 4;
export const MAX_IGNORADOS = 3;

export const DIAS_SEMANA = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
export const diaSemana = (fecha: string): number => new Date(fecha + 'T12:00:00Z').getUTCDay();

export interface TasasDia {
  /** Días mirados por día de la semana (0 = domingo). */
  n: number[];
  /** % de días buenos por día de la semana. */
  bueno: number[];
  /** % de veces hecho de cada hábito por día de la semana. */
  tasa: Record<string, number>[];
}

/** Historial de las últimas SEMANAS semanas anteriores a `hoy`, de los hábitos que hoy son foco o extra. */
export function tasasPorDia(state: AppState, e: Estado2, hoy: string): TasasDia {
  const items = new Map(boardItems({ ...state, order: undefined }).map((i) => [i.id, i]));
  const habs = e.habitos.filter((h) => (h.estado === 'foco' || h.estado === 'extra') && items.has(h.id));
  const n = [0, 0, 0, 0, 0, 0, 0];
  const buenos = [0, 0, 0, 0, 0, 0, 0];
  const hechos: Record<string, number>[] = n.map(() => Object.fromEntries(habs.map((h) => [h.id, 0])));
  for (let i = 1; i <= SEMANAS * 7; i++) {
    const d = addDaysKey(hoy, -i);
    const w = diaSemana(d);
    n[w]++;
    if (esDiaBueno(resumenDelDia(state, e, d).nivel)) buenos[w]++;
    for (const h of habs) if (markOf(state, items.get(h.id)!, d) === 'ok') hechos[w][h.id]++;
  }
  return {
    n,
    bueno: n.map((x, w) => (x ? Math.round((100 * buenos[w]) / x) : 0)),
    tasa: n.map((x, w) => Object.fromEntries(habs.map((h) => [h.id, x ? Math.round((100 * hechos[w][h.id]) / x) : 0]))),
  };
}

export interface ItemPlan {
  id: string;
  nombre: string;
  hecho: boolean;
}

export interface Propuesta {
  /** La tarjeta solo se muestra si el día todavía no está en verde. */
  mostrar: boolean;
  suave: boolean;
  titulo: string;
  porque: string;
  items: ItemPlan[];
}

/** Propuesta para `fecha`. `hoy` sirve para leer las marcas solo del día de hoy. */
export function propuesta(state: AppState, e: Estado2, fecha: string, hoy: string, tasas = tasasPorDia(state, e, hoy)): Propuesta {
  const w = diaSemana(fecha);
  const items = new Map(boardItems({ ...state, order: undefined }).map((i) => [i.id, i]));
  const roles = fecha === hoy ? rolesDelDia(e, fecha) : Object.fromEntries(e.habitos.filter((h) => h.estado === 'foco' || h.estado === 'extra').map((h) => [h.id, h.estado]));
  const suave = tasas.n[w] >= MIN_MUESTRAS && tasas.bueno[w] < UMBRAL_SUAVE;
  const orden = (rol: string) =>
    e.habitos
      .filter((h) => roles[h.id] === rol && items.has(h.id))
      .map((h, i) => ({ h, i }))
      .sort((a, b) => (tasas.tasa[w][b.h.id] ?? 0) - (tasas.tasa[w][a.h.id] ?? 0) || a.i - b.i)
      .map((x) => x.h);
  const elegidos = [...orden('foco').slice(0, suave ? 1 : 2), ...orden('extra').slice(0, suave ? 1 : 3)];
  const lista: ItemPlan[] = elegidos.map((h) => ({ id: h.id, nombre: h.nombre, hecho: fecha === hoy && markOf(state, items.get(h.id)!, fecha) === 'ok' }));
  const enVerde = fecha === hoy && esDiaBueno(resumenDelDia(state, e, fecha).nivel);
  const nombres = lista.map((x) => x.nombre);
  const unir = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}` : (l[0] ?? ''));
  const dia = DIAS_SEMANA[w].toLowerCase();
  return {
    mostrar: !enVerde && lista.length > 0,
    suave,
    titulo: suave ? 'Propuesta para hoy' : 'Propuesta para llegar a verde hoy',
    porque: suave
      ? `${DIAS_SEMANA[w]} suele ser más tranquilo. Con ${unir(nombres)} ya es amarillo. El verde queda como posibilidad: ese día lo lograste el ${tasas.bueno[w]}% de las veces.`
      : `Los que más hacés los ${dia}s. Con estos llegás a verde, pero cualquier combinación de 5 puntos sirve.`,
    items: lista,
  };
}

/** Texto corto para la notificación. */
export function textoAviso(p: Propuesta): { title: string; body: string } {
  const pend = p.items.filter((x) => !x.hecho).map((x) => x.nombre);
  return { title: p.titulo, body: (pend.length ? pend : p.items.map((x) => x.nombre)).join(', ') + '.' };
}

// ---------- Avisos opcionales ----------

export const franja = (fecha: string, hora: number): string => `${fecha}T${hora < 10 ? '0' : ''}${hora}`;
const sinAvisos = (): PlanAvisos => ({ activo: false, ignorados: 0, tocados: [], procesado: 0 });

export function activarAvisos(state: AppState, activo: boolean, now: Date): AppState {
  const a = state.planAvisos ?? sinAvisos();
  return { ...state, planAvisos: { ...a, activo, ignorados: 0, procesado: now.getTime() } };
}

export function registrarToque(state: AppState, slot: string): AppState {
  const a = state.planAvisos;
  if (!a) return state;
  return { ...state, planAvisos: { ...a, ignorados: 0, tocados: [...a.tocados.filter((x) => x !== slot), slot].slice(-30) } };
}

/**
 * Cuenta los avisos que ya pasaron sin tocarse; con 3 seguidos, se apagan solos.
 * El de las 18 no cuenta los días en que el día ya estaba en verde (no se envía).
 */
export function procesarAvisos(state: AppState, e: Estado2, now: Date): AppState {
  const a = state.planAvisos;
  if (!a || !a.activo) return state;
  let ignorados = a.ignorados;
  const desde = Math.max(a.procesado, now.getTime() - 3 * 864e5);
  for (let i = 3; i >= 0; i--) {
    const fecha = addDaysKey(dayOf(now), -i);
    for (const h of HORAS_AVISO) {
      const t = new Date(fecha + 'T00:00:00');
      t.setHours(h, 0, 0, 0);
      if (t.getTime() <= desde || t.getTime() > now.getTime() - 60 * 60 * 1000) continue;
      if (h === 18 && esDiaBueno(resumenDelDia(state, e, fecha).nivel)) continue;
      if (a.tocados.includes(franja(fecha, h))) ignorados = 0;
      else ignorados++;
    }
  }
  const activo = ignorados < MAX_IGNORADOS;
  return { ...state, planAvisos: { ...a, activo, ignorados: activo ? ignorados : 0, procesado: now.getTime() - 60 * 60 * 1000 } };
}

const dayOf = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
