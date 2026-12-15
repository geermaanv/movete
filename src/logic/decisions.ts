/**
 * Puntos de decisión: qué pasa en cada hora prevista (aviso, sin aviso y por qué).
 * Puro. Lo usan la programación de avisos y el log, así lo registrado es lo que se programó.
 */
import { addDays, dayKey } from './dates';
import type { DecisionPoint } from './events';
import { activeOfKind, DEFAULT_P_SILENT, hourCondition } from './experiments';
import { currentSlot, dayComplete, IGNORED_TO_THIN, ignoredInARow, slotHours, slotStatus, slotTime, slotsFor } from './plan';
import type { AppState } from './types';

export const DAYS_AHEAD = 3;

export function planDecisions(state: AppState, now: Date): DecisionPoint[] {
  const paused = state.settings.pausedUntil ?? 0;
  const exp = activeOfKind(state, 'por_hora');
  const hours = slotHours(state.settings);
  const ignored = ignoredInARow(state, now);
  const base = currentSlot(state, now);
  const out: DecisionPoint[] = [];

  for (let d = 0; d < DAYS_AHEAD; d++) {
    const date = dayKey(addDays(now, d));
    const complete = d === 0 && dayComplete(state, date);
    const thin = d === 0 && ignored >= IGNORED_TO_THIN;
    for (const slot of slotsFor(state, date)) {
      const when = slotTime(date, slot, state.settings);
      if (when <= now) continue;
      const p: DecisionPoint = {
        date,
        slot,
        hour: hours[slot],
        at: when.getTime(),
        elegible: false,
        motivo: 'ok',
        avisado: false,
        ignoradosSeguidos: d === 0 ? ignored : 0,
      };
      if (when.getTime() < paused) p.motivo = 'pausa';
      else if (complete) p.motivo = 'dia_completo';
      else if (slotStatus(state, date, slot, now) !== 'proximo') p.motivo = 'ya_respondido';
      else if (thin && (slot - base) % 2 !== 0) p.motivo = 'raleo';
      else {
        p.elegible = true;
        if (exp && date >= exp.start) {
          p.expId = exp.id;
          p.prob = exp.pSilent ?? DEFAULT_P_SILENT;
          p.condicion = hourCondition(exp, date, slot);
        }
        if (p.condicion === 'sin_aviso') p.motivo = 'sin_aviso_experimento';
        else p.avisado = true;
      }
      out.push(p);
    }
  }
  return out;
}
