/**
 * Valores de los hábitos de tipo Valor (peso, cintura): un número por día. Puro.
 * Cargar un valor marca el día como hecho (para el historial); quitarlo lo deja sin marcar.
 * Un dato no suma puntos ni entra en las estadísticas: eso lo decide `dia.ts` por el estado "dato".
 */
import { type BoardItem, setMark } from './board';
import type { AppState } from './types';

export interface Registro {
  fecha: string;
  valor: number;
}

export function valorDe(state: AppState, itemId: string, fecha: string): number | undefined {
  return state.valores?.[itemId]?.[fecha];
}

/** Último valor cargado antes de la fecha (sin incluirla). */
export function ultimoAntes(state: AppState, itemId: string, fecha: string): Registro | null {
  const fechas = Object.keys(state.valores?.[itemId] ?? {}).filter((d) => d < fecha).sort();
  const f = fechas[fechas.length - 1];
  return f ? { fecha: f, valor: state.valores![itemId][f] } : null;
}

/** Último valor cargado hasta la fecha (incluida). */
export function ultimoHasta(state: AppState, itemId: string, fecha: string): Registro | null {
  const v = valorDe(state, itemId, fecha);
  return v !== undefined ? { fecha, valor: v } : ultimoAntes(state, itemId, fecha);
}

const redondear = (v: number) => Math.round(v * 100) / 100;

export function guardarValor(state: AppState, item: BoardItem, fecha: string, valor: number, now = new Date()): AppState {
  const fila = { ...(state.valores?.[item.id] ?? {}), [fecha]: redondear(valor) };
  return setMark({ ...state, valores: { ...(state.valores ?? {}), [item.id]: fila } }, item, fecha, 'ok', now);
}

export function quitarValor(state: AppState, item: BoardItem, fecha: string, now = new Date()): AppState {
  const fila = { ...(state.valores?.[item.id] ?? {}) };
  delete fila[fecha];
  const valores = { ...(state.valores ?? {}) };
  if (Object.keys(fila).length) valores[item.id] = fila;
  else delete valores[item.id];
  return setMark({ ...state, valores }, item, fecha, '', now);
}

/** Los últimos n registros, del más viejo al más nuevo. */
export function serieValores(state: AppState, itemId: string, n = 26): Registro[] {
  const fila = state.valores?.[itemId] ?? {};
  return Object.keys(fila).sort().slice(-n).map((fecha) => ({ fecha, valor: fila[fecha] }));
}

/** Último valor hasta hoy y cuánto cambió respecto del último de hace 30 días o antes (null si no hay con qué comparar). */
export function cambioEn30(state: AppState, itemId: string, hoy: string, addDaysKey: (k: string, n: number) => string): { ultimo: Registro; cambio: number | null } | null {
  const ultimo = ultimoHasta(state, itemId, hoy);
  if (!ultimo) return null;
  const antes = ultimoHasta(state, itemId, addDaysKey(hoy, -30));
  return { ultimo, cambio: antes ? redondear(ultimo.valor - antes.valor) : null };
}

/** "82,4 kg": coma decimal, un decimal. */
export function formatoValor(v: number, unidad: string): string {
  return `${v.toFixed(1).replace('.', ',')} ${unidad}`;
}
