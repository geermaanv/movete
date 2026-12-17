/**
 * Ajustes de un hábito en la 2.0 (tarjeta "Ajustes" del detalle): se marca con Sí/No o Cantidad, cantidad,
 * "sube por semana" y grupo. Puro. Los ejercicios del catálogo conservan sus límites: la unidad no cambia,
 * la cantidad solo baja a mano (sube por la progresión semanal) y el incremento llega a 2 veces el del catálogo.
 */
import { EXERCISE_BY_ID } from '../data/exercises';
import type { AppState } from './types';

export const MAX_INC_FACTOR = 2;

export interface AjustesHabito {
  tipo: 'yn' | 'num' | 'val';
  unidad: string;
  /** Paso al cargar un valor (solo tipo Valor). */
  paso: number;
  cant: number;
  inc: number;
  grupo: string;
  /** Ejercicio del catálogo: unidad fija y cantidad que solo baja. */
  catalogo: boolean;
  maxInc: number | null;
}

export type PatchAjustes = Partial<Pick<AjustesHabito, 'tipo' | 'cant' | 'inc' | 'grupo' | 'unidad' | 'paso'>>;

export function ajustesDe(state: AppState, itemId: string): AjustesHabito | null {
  if (itemId.startsWith('ex:')) {
    const e = EXERCISE_BY_ID[itemId.slice(3)];
    const st = state.exercises[e?.id ?? ''];
    if (!e || !st) return null;
    return { tipo: 'num', unidad: e.unit === 'seg' ? 's' : 'rep', cant: st.dailyTarget, inc: st.inc ?? e.weeklyIncrement, grupo: st.group ?? 'físico', paso: 1, catalogo: true, maxInc: e.weeklyIncrement * MAX_INC_FACTOR };
  }
  const h = state.habits.find((x) => `h:${x.id}` === itemId);
  if (!h) return null;
  const num = !!h.unit && !!h.target;
  const tipo = h.valor ? 'val' : num ? 'num' : 'yn';
  return { tipo, unidad: h.valor?.unit ?? h.unit ?? 'rep', cant: h.target ?? 10, inc: h.inc ?? 1, grupo: h.group ?? 'físico', paso: h.valor?.paso ?? 0.1, catalogo: false, maxInc: null };
}

export type ResultadoAjuste = { ok: true; state: AppState } | { ok: false; motivo: string; state: AppState };

export function ajustar(state: AppState, itemId: string, patch: PatchAjustes): ResultadoAjuste {
  const a = ajustesDe(state, itemId);
  if (!a) return { ok: false, motivo: 'no existe', state };
  if (patch.cant !== undefined && (!Number.isFinite(patch.cant) || patch.cant < 1)) return { ok: false, motivo: 'La cantidad tiene que ser 1 o más', state };
  if (patch.inc !== undefined && (!Number.isFinite(patch.inc) || patch.inc < 0)) return { ok: false, motivo: 'El incremento no puede ser negativo', state };
  if (a.catalogo) {
    if (patch.tipo && patch.tipo !== 'num') return { ok: false, motivo: 'Este ejercicio se marca con cantidad', state };
    if (patch.cant !== undefined && patch.cant > a.cant) return { ok: false, motivo: `La cantidad sube sola con la semana; a mano solo se baja (ahora ${a.cant})`, state };
    if (patch.inc !== undefined && a.maxInc !== null && patch.inc > a.maxInc) return { ok: false, motivo: `Sube como mucho +${a.maxInc} por semana`, state };
    const id = itemId.slice(3);
    const cur = state.exercises[id];
    return { ok: true, state: { ...state, exercises: { ...state.exercises, [id]: { ...cur, dailyTarget: patch.cant ?? cur.dailyTarget, inc: patch.inc ?? cur.inc, group: patch.grupo ?? cur.group } } } };
  }
  const habits = state.habits.map((h) => {
    if (`h:${h.id}` !== itemId) return h;
    const tipo = patch.tipo ?? a.tipo;
    if (tipo === 'yn') return { ...h, unit: undefined, target: undefined, inc: undefined, min: undefined, valor: undefined, group: patch.grupo ?? h.group };
    if (tipo === 'val') return { ...h, unit: undefined, target: undefined, inc: undefined, min: undefined, valor: { unit: patch.unidad ?? h.valor?.unit ?? 'kg', paso: patch.paso ?? h.valor?.paso ?? 0.1 }, group: patch.grupo ?? h.group };
    return { ...h, valor: undefined, unit: h.unit ?? 'rep', target: patch.cant ?? h.target ?? a.cant, inc: patch.inc ?? h.inc ?? a.inc, group: patch.grupo ?? h.group };
  });
  return { ok: true, state: { ...state, habits } };
}
