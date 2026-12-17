/**
 * Lógica del día de la versión 2.0 (borrador, todavía no está conectada a la app).
 * Reglas en `docs/estrategia/definicion-de-hecho.md`. Puro: sin React ni almacenamiento.
 *
 * - Focos (hasta 4) valen 2 puntos y extras (hasta 6) valen 1. Cuentan como máximo 2 focos y 3 extras: tope 7.
 * - Nivel del día: 0 a 1 puntos = 0 (sin tracción), 2 = 1, 3 a 4 = 2, 5 a 6 = 3 (buen día), 7 = 4 (excelente).
 * - Un hábito está en uno de cinco estados: foco, extra, dato, incorporado o abandonado.
 */

export type Rol = 'foco' | 'extra';
/** Un dato (peso, cintura) se registra con un valor: no suma puntos, no cambia el color del día y no tiene tope. */
export type Estado = Rol | 'dato' | 'incorporado' | 'abandonado';
export type Nivel = 0 | 1 | 2 | 3 | 4;

export const TOPE_FOCOS = 4;
export const TOPE_EXTRAS = 6;
export const FOCOS_QUE_CUENTAN = 2;
export const EXTRAS_QUE_CUENTAN = 3;
export const PUNTOS_FOCO = 2;
export const PUNTOS_EXTRA = 1;
export const MAX_PUNTOS = PUNTOS_FOCO * FOCOS_QUE_CUENTAN + PUNTOS_EXTRA * EXTRAS_QUE_CUENTAN; // 7

export const NOMBRE_NIVEL = ['sin tracción', 'en marcha', 'bien', 'buen día', 'excelente'] as const;

/** Color de fondo del día y color de texto que se lee sobre él. */
export const COLOR_NIVEL: { bg: string; fg: string }[] = [
  { bg: '#e3e1da', fg: '#1d1d1b' }, // gris
  { bg: '#e8624a', fg: '#1d1d1b' }, // rojo
  { bg: '#f0c53d', fg: '#1d1d1b' }, // amarillo
  { bg: '#2f9e6b', fg: '#ffffff' }, // verde: buen día
  { bg: '#2a8bd6', fg: '#ffffff' }, // celeste: excelente
];

/** Puntos del día a partir de cuántos focos y extras se hicieron (los de más no suman). */
export function puntos(focosHechos: number, extrasHechos: number): number {
  const f = Math.min(Math.max(focosHechos, 0), FOCOS_QUE_CUENTAN);
  const e = Math.min(Math.max(extrasHechos, 0), EXTRAS_QUE_CUENTAN);
  return PUNTOS_FOCO * f + PUNTOS_EXTRA * e;
}

export function nivel(p: number): Nivel {
  return p >= 7 ? 4 : p >= 5 ? 3 : p >= 3 ? 2 : p >= 2 ? 1 : 0;
}

/** Un hábito en un día: su rol ese día (foto del día) y si se hizo. Salteado no suma ni resta. */
export interface HabitoDia {
  id: string;
  rol: Rol;
  hecho: boolean;
  salteado?: boolean;
}

export interface ResumenDia {
  puntos: number;
  nivel: Nivel;
  focosHechos: number;
  extrasHechos: number;
  hechos: number;
}

/** El día se calcula con los roles que cada hábito tenía ese día; cambiar roles después no recalcula días pasados. */
export function resumenDia(habitos: HabitoDia[]): ResumenDia {
  const hechos = habitos.filter((h) => h.hecho && !h.salteado);
  const focosHechos = hechos.filter((h) => h.rol === 'foco').length;
  const extrasHechos = hechos.filter((h) => h.rol === 'extra').length;
  const p = puntos(focosHechos, extrasHechos);
  return { puntos: p, nivel: nivel(p), focosHechos, extrasHechos, hechos: hechos.length };
}

/** Frase del título de Hoy. */
export function frase(n: Nivel, hechos: number): string {
  if (n === 4) return 'Hoy es un excelente día';
  if (n === 3) return 'Hoy es un buen día';
  return hechos > 0 ? `Hoy vamos ${hechos} ${hechos === 1 ? 'hábito' : 'hábitos'}` : 'Hoy';
}

/** Un día con 3 estrellas o más (verde o celeste) cuenta como día bueno. */
export const esDiaBueno = (n: Nivel): boolean => n >= 3;

// ---------- Ciclo de vida ----------

export interface Habito {
  id: string;
  nombre: string;
  estado: Estado;
  /** Fecha (YYYY-MM-DD) en que pasó a incorporado o abandonado. */
  archivadoEl?: string;
  /** Todavía hay que preguntar "¿lo soltás?" (viene de la migración): está fuera de la grilla hasta que se conteste. */
  porPreguntar?: boolean;
  /** Fecha de la última vez que se contestó "todavía no": no se vuelve a preguntar hasta pasadas 4 semanas. */
  preguntadoEl?: string;
}

export interface Lugares {
  focos: number;
  extras: number;
  focosLibres: number;
  extrasLibres: number;
}

export function lugares(habitos: Habito[]): Lugares {
  const focos = habitos.filter((h) => h.estado === 'foco').length;
  const extras = habitos.filter((h) => h.estado === 'extra').length;
  return { focos, extras, focosLibres: TOPE_FOCOS - focos, extrasLibres: TOPE_EXTRAS - extras };
}

export type Cambio = { ok: true; habitos: Habito[] } | { ok: false; motivo: string; habitos: Habito[] };

/**
 * Cambia el estado de un hábito. Foco y extra respetan los topes (4 y 6): si no hay lugar, no se cambia.
 * Incorporado y abandonado archivan con fecha; volver a foco o extra la borra. No se pierde el historial.
 */
export function cambiarEstado(habitos: Habito[], id: string, a: Estado, hoy: string): Cambio {
  const h = habitos.find((x) => x.id === id);
  if (!h) return { ok: false, motivo: 'no existe', habitos };
  if (h.estado === a) return { ok: true, habitos };
  const l = lugares(habitos);
  if (a === 'foco' && l.focosLibres <= 0) return { ok: false, motivo: 'Ya hay 4 focos', habitos };
  if (a === 'extra' && l.extrasLibres <= 0) return { ok: false, motivo: 'Ya hay 6 extras', habitos };
  const archivando = a === 'incorporado' || a === 'abandonado';
  const nuevo: Habito = { ...h, estado: a, archivadoEl: archivando ? hoy : undefined };
  return { ok: true, habitos: habitos.map((x) => (x.id === id ? nuevo : x)) };
}

/** Un hábito nuevo entra solo si hay lugar libre del rol pedido: para sumar uno hay que soltar otro antes. */
export function crearHabito(habitos: Habito[], id: string, nombre: string, rol: Rol | 'dato'): Cambio {
  const nm = nombre.trim();
  if (!nm) return { ok: false, motivo: 'falta el nombre', habitos };
  if (habitos.some((h) => h.id === id)) return { ok: false, motivo: 'id repetido', habitos };
  const l = lugares(habitos);
  if (rol === 'foco' && l.focosLibres <= 0) return { ok: false, motivo: 'Ya hay 4 focos', habitos };
  if (rol === 'extra' && l.extrasLibres <= 0) return { ok: false, motivo: 'Ya hay 6 extras', habitos };
  return { ok: true, habitos: [...habitos, { id, nombre: nm, estado: rol }] };
}

// ---------- "¿Lo soltás?" ----------

export const SEMANAS_SIN_HECHOS_PARA_PREGUNTAR = 4;

/** Respuestas a "¿lo soltás?": se cuentan, no se muestran. */
export interface RespuestasSoltar {
  total: number;
  porHabito: Record<string, number>;
}

export function registrarRespuesta(r: RespuestasSoltar, habitoId: string): RespuestasSoltar {
  return { total: r.total + 1, porHabito: { ...r.porHabito, [habitoId]: (r.porHabito[habitoId] ?? 0) + 1 } };
}
