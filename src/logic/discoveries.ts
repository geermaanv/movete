import { EXERCISE_BY_ID } from '../data/exercises';
import { LOOP_HISTORY } from '../data/loopHistory';
import { MONTH, addDays, weekdayPlural, dayKey, formatDay, isoWeek, parseDayKey } from './dates';
import { TEMPLATE_BY_ID } from './experiments';
import { allWeeks, exerciseDays, fulfilledDays, slotHours } from './plan';
import type { AppState } from './types';

/** Un descubrimiento sobre vos, calculado solo con tus datos. */
export interface Discovery {
  id: string;
  teaser: string; // lo que se ve con la pieza tapada
  title: string;
  text: string;
  weight: number; // mayor = más interesante (se reserva para la pieza de la semana)
}

/** Altura aproximada que sube el centro de masa en una sentadilla a la silla: estimación propia, no medida. */
const SQUAT_RISE_M = 0.4;
const FLOOR_M = 3;

function totalReps(state: AppState, exerciseId: string): number {
  let n = 0;
  for (const l of state.logs) for (const s of l.sets) if (s.exerciseId === exerciseId) n += s.amount;
  return n;
}

function pct(a: number, b: number): number {
  return b === 0 ? 0 : Math.round((a / b) * 100);
}

export function computeDiscoveries(state: AppState, now: Date): Discovery[] {
  const out: Discovery[] = [];
  const squatDays = exerciseDays(state, 'sentadilla');
  const malaDays = exerciseDays(state, 'malasana');
  const fulfilled = fulfilledDays(state);
  const firstSquat = [...squatDays].sort()[0];

  // 1. Acumulado
  const reps = totalReps(state, 'sentadilla');
  if (firstSquat) {
    out.push({
      id: 'acumulado',
      teaser: 'Algo que fuiste juntando',
      title: 'Acumulado',
      text:
        `Hiciste sentadillas ${squatDays.size} días desde el ${formatDay(firstSquat)}` +
        (reps > 0 ? `, ${reps} repeticiones registradas en movete.` : '.'),
      weight: 1,
    });
  }

  // 2. Equivalencia
  if (reps >= 20) {
    const floors = Math.round((reps * SQUAT_RISE_M) / FLOOR_M);
    out.push({
      id: 'equivalencia',
      teaser: 'Cuántos pisos…',
      title: 'Equivalencia',
      text: `Tus ${reps} sentadillas equivalen, a ojo, a subir ${floors} pisos por escalera.`,
      weight: 1,
    });
  }

  // 3. Mejor hora
  const bySlot = new Map<number, number>();
  for (const l of state.logs) if (l.slot >= 0) bySlot.set(l.slot, (bySlot.get(l.slot) ?? 0) + 1);
  if (state.logs.length >= 10 && bySlot.size > 0) {
    const [slot, n] = [...bySlot.entries()].sort((a, b) => b[1] - a[1])[0];
    const hour = slotHours(state.settings)[slot];
    out.push({ id: 'mejor_hora', teaser: 'Algo sobre tus horarios', title: 'Tu mejor hora', text: `El snack que más cumplís es el de las ${hour}: ${n} veces.`, weight: 2 });
  }

  // 4. Día fuerte / débil (últimos 120 días con historial)
  const counts = Array(7).fill(0);
  const totals = Array(7).fill(0);
  const first = [...fulfilled].sort()[0];
  if (first) {
    for (let i = 1; i <= 120; i++) {
      const d = addDays(now, -i);
      if (dayKey(d) < first) break;
      totals[d.getDay()]++;
      if (fulfilled.has(dayKey(d))) counts[d.getDay()]++;
    }
    const rates = counts.map((c, i) => (totals[i] ? c / totals[i] : -1));
    if (totals.every((t) => t >= 3)) {
      const best = rates.indexOf(Math.max(...rates));
      const worst = rates.indexOf(Math.min(...rates.filter((r) => r >= 0)));
      out.push({
        id: 'dia',
        teaser: `Algo sobre tus ${weekdayPlural(worst)}`,
        title: 'Tu semana por dentro',
        text: `Los ${weekdayPlural(best)} te movés el ${Math.round(rates[best] * 100)}% de las veces; los ${weekdayPlural(worst)}, el ${Math.round(rates[worst] * 100)}%.`,
        weight: 2,
      });
    }
  }

  // 5. Progreso del objetivo
  const sq = state.progression.filter((p) => p.exerciseId === 'sentadilla');
  if (sq.length > 0) {
    const from = sq[sq.length - 1].from;
    const to = state.exercises.sentadilla.dailyTarget;
    out.push({ id: 'progreso', teaser: 'Cuánto subiste', title: 'Progreso', text: `Pasaste de ${from} a ${to} sentadillas por día en ${sq.length} cambios de semana.`, weight: 3 });
  }

  // 6. Técnica
  if (state.logs.length >= 5) {
    const clean = state.logs.filter((l) => l.technique === 'limpia').length;
    const talk = state.logs.filter((l) => l.canTalk).length;
    out.push({
      id: 'tecnica',
      teaser: 'Cómo te movés',
      title: 'Técnica',
      text: `${pct(clean, state.logs.length)}% de tus snacks con técnica limpia y ${pct(talk, state.logs.length)}% pudiendo hablar.`,
      weight: 1,
    });
  }

  // 7. Posponer
  const snoozed = Object.entries(state.snoozeCount).sort((a, b) => b[1] - a[1]);
  if (snoozed.length && snoozed[0][1] >= 3) {
    out.push({ id: 'posponer', teaser: 'Lo que dejás para después', title: 'Lo que más posponés', text: `El snack de las ${snoozed[0][0]} es el que más posponés (${snoozed[0][1]} veces).`, weight: 2 });
  }

  // 8. Combinación sentadillas + malasana
  const both = [...squatDays].filter((d) => malaDays.has(d)).length;
  if (squatDays.size >= 10) {
    out.push({
      id: 'combinacion',
      teaser: 'Dos ejercicios que se llevan bien',
      title: 'Combinación',
      text: `${both} de tus ${squatDays.size} días de sentadillas también hiciste malasana (${pct(both, squatDays.size)}%).`,
      weight: 2,
    });
  }

  // 9. Récord mensual de días con sentadillas
  const byMonth = new Map<string, number>();
  for (const d of squatDays) byMonth.set(d.slice(0, 7), (byMonth.get(d.slice(0, 7)) ?? 0) + 1);
  const thisMonth = dayKey(now).slice(0, 7);
  const past = [...byMonth.entries()].filter(([m]) => m < thisMonth).sort((a, b) => b[1] - a[1]);
  if (past.length) {
    const [m, n] = past[0];
    const cur = byMonth.get(thisMonth) ?? 0;
    const label = `${MONTH[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}`;
    out.push({
      id: 'record',
      teaser: 'Tu propio récord',
      title: 'Récord',
      text: cur > n ? `¡Superaste tu récord! Este mes llevás ${cur} días de sentadillas; el anterior era ${label} con ${n}.` : `Tu mejor mes fue ${label}: ${n} días de sentadillas. Este mes llevás ${cur}.`,
      weight: 3,
    });
  }

  // 10. Proyección
  const target = state.exercises.sentadilla.dailyTarget;
  const inc = EXERCISE_BY_ID.sentadilla.weeklyIncrement;
  const goal = (Math.floor(target / 5) + 1) * 5; // próximo múltiplo de 5
  {
    const weeks = Math.ceil((goal - target) / inc);
    const when = addDays(now, weeks * 7);
    out.push({
      id: 'proyeccion',
      teaser: 'Hacia dónde vas',
      title: 'Proyección',
      text: `Si progresás todas las semanas, llegás a ${goal} sentadillas por día alrededor del ${when.getDate()} de ${MONTH[when.getMonth()]}.`,
      weight: 3,
    });
  }

  // 11. Reentrada: cuánto tardás en volver después de cortar
  const sorted = [...fulfilled].sort();
  const gaps: number[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const g = Math.round((parseDayKey(sorted[i]).getTime() - parseDayKey(sorted[i - 1]).getTime()) / 86400000) - 1;
    if (g >= 2) gaps.push(g);
  }
  if (gaps.length >= 2) {
    const avg = Math.round(gaps.slice(0, -1).reduce((a, b) => a + b, 0) / (gaps.length - 1));
    const last = gaps[gaps.length - 1];
    out.push({
      id: 'reentrada',
      teaser: 'Qué pasa cuando cortás',
      title: 'Reentrada',
      text: `Cuando cortás, volvés en ${avg} días en promedio. La última vez tardaste ${last}.`,
      weight: 2,
    });
  }

  // 12. Hábitos propios vs movimiento
  for (const h of state.habits.filter((x) => !x.archived && x.days.length >= 14)) {
    const hd = new Set(h.days);
    const withH = [...hd].filter((d) => fulfilled.has(d)).length;
    const since = [...hd].sort()[0];
    let noH = 0;
    let noHMove = 0;
    for (let d = parseDayKey(since); d < now; d = addDays(d, 1)) {
      const k = dayKey(d);
      if (hd.has(k)) continue;
      noH++;
      if (fulfilled.has(k)) noHMove++;
    }
    if (noH >= 5) {
      out.push({
        id: `habito_${h.id}`,
        teaser: `Algo sobre "${h.name}"`,
        title: `${h.name} y movimiento`,
        text: `Los días con "${h.name}" te movés el ${pct(withH, hd.size)}% de las veces; los otros días, el ${pct(noHMove, noH)}%.`,
        weight: 2,
      });
    }
  }

  // 13. Semanas completas
  const weeks = allWeeks(state, now).filter((w) => w.monday < dayKey(now));
  const complete = weeks.filter((w) => w.complete).length;
  if (weeks.length >= 4) {
    out.push({ id: 'semanas', teaser: 'Tus semanas', title: 'Semanas completas', text: `${complete} de tus ${weeks.length} semanas tuvieron 5 días o más con movimiento.`, weight: 1 });
  }

  // 14. Primer registro de Loop
  if (LOOP_HISTORY.malasana.length) {
    out.push({
      id: 'malasana_inicio',
      teaser: 'Cuándo empezó todo',
      title: 'El comienzo',
      text: `Tu primera malasana registrada fue el ${formatDay(LOOP_HISTORY.malasana[0])}. Desde entonces: ${malaDays.size} días.`,
      weight: 1,
    });
  }

  // Experimentos cerrados: el resultado de cada uno es un descubrimiento (el más reciente, el de la semana).
  for (const e of state.experiments ?? []) {
    if (e.status !== 'cerrado' || !e.result || !e.end) continue;
    const recent = parseDayKey(e.end).getTime() >= addDays(now, -14).getTime();
    out.push({
      id: `exp_${e.id}`,
      teaser: 'Lo que salió de un experimento con vos',
      title: `Experimento: ${TEMPLATE_BY_ID[e.template].title}`,
      text: `${e.result} Hipótesis: “${e.hypothesis}”.${e.decision ? ` Decisión: ${e.decision}.` : ''}`,
      weight: recent ? 4 : 1,
    });
  }

  return out;
}

/** Hash simple y estable para elegir descubrimientos por semana. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * Reparte descubrimientos en las 7 piezas de la semana y reserva el más interesante para el cierre.
 * Determinístico por semana: las piezas tapadas muestran siempre el mismo adelanto.
 */
export function weekDiscoveries(all: Discovery[], monday: string): { pieces: Discovery[]; weekly: Discovery | null } {
  if (all.length === 0) return { pieces: [], weekly: null };
  const seed = hash(isoWeek(parseDayKey(monday)));
  const sorted = [...all].sort((a, b) => b.weight - a.weight || a.id.localeCompare(b.id));
  const topWeight = sorted[0].weight;
  const top = sorted.filter((d) => d.weight === topWeight);
  const weekly = top[seed % top.length];
  const rest = all.filter((d) => d !== weekly).sort((a, b) => (hash(a.id + seed) % 997) - (hash(b.id + seed) % 997));
  const pieces = Array.from({ length: 7 }, (_, i) => rest[i % Math.max(1, rest.length)] ?? weekly);
  return { pieces, weekly };
}
