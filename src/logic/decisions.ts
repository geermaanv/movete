/**
 * Puntos de decisión (v1.3): un aviso por día, a la noche, solo si quedan casillas sin marcar.
 * Puro. Lo usan la programación de avisos y el log, así lo registrado es lo que se programó.
 */
import { boardItems, dayBoard } from './board';
import { addDays, dayKey, parseDayKey } from './dates';
import type { DecisionPoint } from './events';
import { activeOfKind, weekCondition } from './experiments';
import type { AppState } from './types';

export const DAYS_AHEAD = 3;
/** El aviso de la noche usa slot fijo (había uno por hora hasta la v1.2). */
export const EVENING_SLOT = 0;

export function eveningTime(state: AppState, date: string): Date {
  const d = parseDayKey(date);
  d.setHours(state.settings.habitCheckHour, 0, 0, 0);
  return d;
}

/** ¿Esa semana del experimento "noche" va sin aviso? */
export function eveningSilent(state: AppState, date: string): { expId: string; silent: boolean } | null {
  const exp = activeOfKind(state, 'semanal');
  if (!exp || exp.template !== 'noche' || date < exp.start) return null;
  return { expId: exp.id, silent: weekCondition(exp, date) === 1 };
}

export function planDecisions(state: AppState, now: Date): DecisionPoint[] {
  const paused = state.settings.pausedUntil ?? 0;
  const items = boardItems(state);
  const out: DecisionPoint[] = [];
  for (let d = 0; d < DAYS_AHEAD; d++) {
    const date = dayKey(addDays(now, d));
    const when = eveningTime(state, date);
    if (when <= now) continue;
    const p: DecisionPoint = {
      date,
      slot: EVENING_SLOT,
      hour: state.settings.habitCheckHour,
      at: when.getTime(),
      elegible: false,
      motivo: 'ok',
      avisado: false,
      ignoradosSeguidos: 0,
    };
    if (items.length === 0 || when.getTime() < paused) p.motivo = 'pausa';
    else if (d === 0 && dayBoard(state, date, items).closed) p.motivo = 'dia_completo';
    else {
      p.elegible = true;
      const e = eveningSilent(state, date);
      if (e) {
        p.expId = e.expId;
        p.condicion = e.silent ? 'sin_aviso' : 'aviso';
      }
      if (p.condicion === 'sin_aviso') p.motivo = 'sin_aviso_experimento';
      else p.avisado = true;
    }
    out.push(p);
  }
  return out;
}
