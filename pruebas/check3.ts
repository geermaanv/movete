import { defaultState, ignoredInARow, newId, slotTime } from '../src/logic/plan';
import { dayKey, addDays, addDaysKey } from '../src/logic/dates';
import { newExperiment, startExperiment, hourCondition, weekCondition, isSilentSlot, applyExperimentWeek, mosaicHidden, closeExperiment, unitHash } from '../src/logic/experiments';
import { planDecisions } from '../src/logic/decisions';
import { analyzeHourly, analyzeWeekly, decisionPointsCsv, permutationTestBinary, pairedSignFlipTest } from '../src/logic/analysis';
import { diffEvents, type LogEvent, type DecisionPoint } from '../src/logic/events';
import { computeDiscoveries } from '../src/logic/discoveries';

const ok = (c: boolean, m: string) => { console.log(c ? 'OK ' : 'FALLA', m); if (!c) process.exitCode = 1; };

// 1. Sorteo por hora: proporción ~30%
const st0 = defaultState();
const exp = newExperiment('aviso', 'Con aviso hago más', new Date(2026, 11, 16, 8), 'e1');
exp.seed = 12345;
let silent = 0, tot = 0;
for (let d = 0; d < 200; d++) for (let s = 0; s < 11; s++) { tot++; if (hourCondition(exp, addDaysKey('2026-12-16', d), s) === 'sin_aviso') silent++; }
ok(Math.abs(silent / tot - 0.3) < 0.03, `sin aviso ${(silent / tot).toFixed(3)} ≈ 0,30`);
ok(Math.abs(unitHash('a') - unitHash('a')) === 0, 'hash estable');

// 2. Semanal: pares balanceados
const wexp = newExperiment('mosaico', 'Visible suma', new Date(2026, 11, 16), 'w1');
ok(wexp.start === '2026-12-21', `semanal empieza lunes siguiente: ${wexp.start}`);
let balanced = true;
for (let p = 0; p < 20; p++) {
  const a = weekCondition(wexp, addDaysKey(wexp.start, p * 14));
  const b = weekCondition(wexp, addDaysKey(wexp.start, p * 14 + 7));
  if (a === b) balanced = false;
}
ok(balanced, 'cada par tiene A y B');
ok(weekCondition(wexp, addDaysKey(wexp.start, 3)) === weekCondition(wexp, wexp.start), 'condición constante en la semana');

// 3. planDecisions con experimento
let st = startExperiment(st0, exp);
const now = new Date(2026, 11, 16, 8, 30);
const pts = planDecisions(st, now);
const hoy = pts.filter((p) => p.date === '2026-12-16');
ok(hoy.length === 11 && hoy.every((p) => p.elegible), `11 puntos elegibles hoy (${hoy.length})`);
ok(hoy.filter((p) => p.condicion === 'sin_aviso').every((p) => !p.avisado && p.motivo === 'sin_aviso_experimento'), 'sin_aviso no se avisa');
ok(hoy.filter((p) => p.condicion === 'aviso').every((p) => p.avisado), 'aviso se avisa');
console.log('   hoy sin aviso:', hoy.filter((p) => !p.avisado).map((p) => p.hour).join(','));

// 4. Ignorados no cuentan horas sin aviso
const late = new Date(2026, 11, 16, 19, 30);
const ign = ignoredInARow(st, late);
const silentToday = hoy.filter((p) => p.condicion === 'sin_aviso').length;
ok(ign === 11 - silentToday, `ignorados=${ign} (11 − ${silentToday} sin aviso)`);

// 5. Pausa y día completo
const paused = { ...st, settings: { ...st.settings, pausedUntil: new Date(2026, 11, 16, 12, 0).getTime() } };
const pp = planDecisions(paused, now).filter((p) => p.date === '2026-12-16');
ok(pp.filter((p) => p.motivo === 'pausa').length === 3 && pp.filter((p) => p.motivo === 'pausa').every((p) => !p.elegible), 'pausa 9-11 no elegible');

// 6. Análisis por hora con datos simulados: con aviso 60%, sin aviso 20%
const events: LogEvent[] = [];
const logs = [] as typeof st.logs;
let rnd = 1;
const r = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
for (let d = 0; d < 21; d++) {
  const date = addDaysKey('2026-12-16', d);
  const ptsD = planDecisions(st, new Date(addDays(new Date(2026, 11, 16, 0, 1), d)));
  for (const p of ptsD.filter((x) => x.date === date)) {
    events.push({ ts: p.at, tz: -180, dia: date, tipo: 'punto_decision', datos: p as unknown as Record<string, unknown>, v: '1.2.0', exp: 'e1' });
    const prob = p.condicion === 'aviso' ? 0.6 : 0.2;
    if (r() < prob) logs.push({ id: newId(), ts: p.at + 12 * 60000, startTs: p.at + 8 * 60000, date, slot: p.slot, block: 'piernas', sets: [{ exerciseId: 'sentadilla', amount: 7 }], canTalk: true, technique: 'limpia', effort: 'justo' });
  }
}
const res = analyzeHourly(exp, events, logs, new Date(2027, 0, 10));
console.log('  ', res.summary, res.note);
ok(res.verdict === 'clara' && res.diff > 0.25, 'detecta diferencia clara');
// sin efecto
const logs2 = logs.map((l) => l);
const events2 = events.map((e) => e);
let noEff = 0;
const ev3 = events2; const logs3: typeof logs = [];
for (const e of ev3) { const p = e.datos as unknown as DecisionPoint; if (r() < 0.4) logs3.push({ ...logs2[0], startTs: p.at + 5 * 60000, ts: p.at + 9 * 60000, date: p.date, slot: p.slot }); }
const res3 = analyzeHourly(exp, ev3, logs3, new Date(2027, 0, 10));
console.log('  ', res3.summary, res3.note);
ok(res3.verdict !== 'clara', 'sin efecto real no da "clara"');
noEff++;
// falsos positivos: 200 simulaciones nulas
let fp = 0;
for (let k = 0; k < 200; k++) {
  const a = Array.from({ length: 50 }, () => (r() < 0.4 ? 1 : 0));
  const b = Array.from({ length: 25 }, () => (r() < 0.4 ? 1 : 0));
  if (permutationTestBinary(a, b, 500, k + 1) < 0.05) fp++;
}
ok(fp / 200 < 0.09, `falsos positivos ${fp}/200 ≈ 5%`);
ok(pairedSignFlipTest([1, 1, 1, 1]) === 0.125, 'exacta 4 pares: p mínimo 0,125');
ok(pairedSignFlipTest([2, 1, 3, 2, 1, 2]) < 0.05, '6 pares consistentes: p<0,05');

// 7. Semanal: análisis
let sw = startExperiment(st0, wexp);
for (let w = 0; w < 12; w++) {
  const monday = addDaysKey(wexp.start, w * 7);
  const days = weekCondition(wexp, monday) === 0 ? 6 : 4;
  for (let i = 0; i < days; i++) sw.logs.push({ ...logs2[0], id: newId(), date: addDaysKey(monday, i) });
}
const rw = analyzeWeekly(sw.experiments![0], sw, new Date(2027, 2, 20));
console.log('  ', rw.summary, rw.note);
ok(rw.arms[0].n === 6 && rw.verdict === 'clara', 'semanal 6 pares con diferencia clara');

// 8. mosaico oculto
const hiddenWeek = [0, 1].map((k) => addDaysKey(wexp.start, k * 7)).find((m) => weekCondition(wexp, m) === 1)!;
const tue = new Date(hiddenWeek + 'T10:00:00'); tue.setDate(tue.getDate() + 1);
const sun = new Date(hiddenWeek + 'T10:00:00'); sun.setDate(sun.getDate() + 6);
ok(mosaicHidden(sw, tue) && !mosaicHidden(sw, sun), 'oculto martes, visible domingo');

// 9. intervalo
const iexp = newExperiment('intervalo', 'Cada 2 igual', new Date(2026, 11, 21, 9), 'i1');
let si = startExperiment(st0, iexp);
const w0 = applyExperimentWeek(si, new Date(2026, 11, 22));
const w1 = applyExperimentWeek(si, new Date(2026, 11, 29));
ok(new Set([w0.settings.intervalHours, w1.settings.intervalHours]).size === 2, `intervalo alterna ${w0.settings.intervalHours}/${w1.settings.intervalHours}`);
const closed = closeExperiment({ ...w1, settings: { ...w1.settings, intervalHours: 2 } }, 'i1', new Date(2027, 1, 1), 'descartar', 'res');
ok(closed.settings.intervalHours === 1 && closed.experiments![0].status === 'cerrado', 'al cerrar restaura intervalo');
ok(applyExperimentWeek(closed, new Date(2027, 1, 8)) === closed, 'cerrado ya no toca nada');

// 10. diffEvents
const d = diffEvents(st0, si);
ok(d.some((e) => e.tipo === 'experimento'), 'alta de experimento en log');
const d2 = diffEvents(w1, closed);
ok(d2.some((e) => e.tipo === 'config_cambiada') && d2.some((e) => e.tipo === 'experimento' && e.datos.accion === 'cierre'), 'cierre y cambio de config');
const h = { ...st0, habits: st0.habits.map((x, i) => (i === 0 ? { ...x, days: [...x.days, '2026-12-16'] } : x)) };
ok(diffEvents(st0, h).filter((e) => e.tipo === 'habito_marcado').length === 1, 'hábito marcado');
ok(diffEvents(st0, st0).length === 0, 'sin cambios, sin eventos');

// 11. descubrimiento de experimento
const disc = computeDiscoveries(closed, new Date(2027, 1, 3));
ok(disc.some((x) => x.id === 'exp_i1' && x.weight === 4), 'experimento cerrado → descubrimiento');

// 12. CSV
const csv = decisionPointsCsv(events.slice(0, 5), logs);
console.log(csv.split('\n').slice(0, 3).join('\n'));
