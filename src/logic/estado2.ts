/**
 * Estado de la 2.0 (paso 1 del pedido): une `dia.ts` con el estado de la app.
 * Los ids son los de las casillas del tablero ("ex:sentadilla", "h:loop_56"), así las marcas existentes
 * se leen igual y no se migra ni se borra ningún dato: esto solo agrega una capa de roles.
 * Puro: sin React ni almacenamiento.
 */
import { boardItems, markOf, type BoardItem } from './board';
import {
  cambiarEstado, crearHabito, registrarRespuesta, resumenDia,
  type Cambio, type Estado, type Habito, type HabitoDia, type ResumenDia, type RespuestasSoltar, type Rol,
} from './dia';
import type { AppState } from './types';

export interface Estado2 {
  /** Primer día con roles guardados por día. Antes de esa fecha se usan los roles actuales (aproximación). */
  desde: string;
  habitos: Habito[];
  /** Foto de roles por día (YYYY-MM-DD → id → rol). Cambiar roles después no recalcula días pasados. */
  fotos: Record<string, Record<string, Rol>>;
  respuestas: RespuestasSoltar;
}

/** Roles con los que arranca la 2.0 (decididos por el dueño en el prototipo). */
export const FOCOS_INICIALES = ['ex:sentadilla', 'h:loop_56', 'h:loop_28', 'ex:malasana'];
export const EXTRAS_INICIALES = ['h:loop_26', 'h:loop_32', 'h:loop_43', 'h:loop_50', 'h:loop_57'];
/** Hábitos activos que no entran a la grilla: se pregunta "¿lo soltás?" (Meditación y Tai Chi). */
export const POR_PREGUNTAR_INICIAL = ['h:loop_44', 'h:loop_55'];

/**
 * Arma el estado 2.0 desde el estado actual. Las casillas que no están en las listas iniciales no entran
 * (ej. ejercicios del catálogo congelados): siguen en `state` sin tocar.
 */
export function migrar(state: AppState, hoy: string): Estado2 {
  const items = new Map(boardItems({ ...state, order: undefined }).map((i) => [i.id, i]));
  const nombre = (id: string) => items.get(id)?.label ?? id;
  const habitos: Habito[] = [];
  for (const id of FOCOS_INICIALES) if (items.has(id)) habitos.push({ id, nombre: nombre(id), estado: 'foco' });
  for (const id of EXTRAS_INICIALES) if (items.has(id)) habitos.push({ id, nombre: nombre(id), estado: 'extra' });
  for (const id of POR_PREGUNTAR_INICIAL)
    if (items.has(id)) habitos.push({ id, nombre: nombre(id), estado: 'abandonado', porPreguntar: true });
  return { desde: hoy, habitos, fotos: {}, respuestas: { total: 0, porHabito: {} } };
}

/** Estado 2.0 del estado dado; si todavía no existe, lo migra. */
export function dia2De(state: AppState, hoy: string): Estado2 {
  return state.dia2 ?? migrar(state, hoy);
}

/** Roles de un día: la foto si existe; si no, los roles actuales de foco y extra. */
export function rolesDelDia(e: Estado2, fecha: string): Record<string, Rol> {
  if (e.fotos[fecha]) return e.fotos[fecha];
  const r: Record<string, Rol> = {};
  for (const h of e.habitos) if (h.estado === 'foco' || h.estado === 'extra') r[h.id] = h.estado;
  return r;
}

/** Guarda la foto de roles del día si todavía no hay (se llama al marcar algo ese día). */
export function tomarFoto(e: Estado2, fecha: string): Estado2 {
  if (e.fotos[fecha]) return e;
  return { ...e, fotos: { ...e.fotos, [fecha]: rolesDelDia(e, fecha) } };
}

/** Los hábitos de un día con su rol de ese día y si se hicieron o se saltearon (lee las marcas del tablero). */
export function habitosDelDia(state: AppState, e: Estado2, fecha: string): HabitoDia[] {
  const roles = rolesDelDia(e, fecha);
  const items = new Map(boardItems({ ...state, order: undefined }).map((i) => [i.id, i] as [string, BoardItem]));
  const out: HabitoDia[] = [];
  for (const id of Object.keys(roles)) {
    const it = items.get(id);
    if (!it) continue;
    const m = markOf(state, it, fecha);
    out.push({ id, rol: roles[id], hecho: m === 'ok', salteado: m === 'skip' });
  }
  return out;
}

export function resumenDelDia(state: AppState, e: Estado2, fecha: string): ResumenDia {
  return resumenDia(habitosDelDia(state, e, fecha));
}

// ---------- Cambios (devuelven un estado nuevo; si no se puede, el mismo con el motivo) ----------

const conHabitos = (e: Estado2, c: Cambio): { e: Estado2; ok: boolean; motivo?: string } =>
  c.ok ? { e: { ...e, habitos: c.habitos }, ok: true } : { e, ok: false, motivo: c.motivo };

export function cambiar(e: Estado2, id: string, a: Estado, hoy: string) {
  const r = conHabitos(e, cambiarEstado(e.habitos, id, a, hoy));
  // Contestar la pregunta (incorporar, abandonar o reactivar) la cierra.
  if (r.ok) r.e = { ...r.e, habitos: r.e.habitos.map((h) => (h.id === id ? { ...h, porPreguntar: undefined } : h)) };
  return r;
}

export function crear(e: Estado2, id: string, nombre: string, rol: Rol) {
  return conHabitos(e, crearHabito(e.habitos, id, nombre, rol));
}

/** Contestar "¿lo soltás?" cuenta la respuesta; "todavía no" deja el hábito por preguntar. */
export function responder(e: Estado2, id: string, destino: 'incorporado' | 'abandonado' | 'todavia', hoy: string) {
  const e1 = { ...e, respuestas: registrarRespuesta(e.respuestas, id) };
  if (destino === 'todavia') return { e: e1, ok: true };
  return cambiar(e1, id, destino, hoy);
}
