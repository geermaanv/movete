import { defaultState, applyWeekly } from '../src/logic/plan';
import { addDaysKey, dayKey } from '../src/logic/dates';
import { boardItems, dayBoard, markOf, setMark, NEXT_MARK, itemStats, loopScore, allGreenDays, boardTarget, itemSub } from '../src/logic/board';
import { planDecisions } from '../src/logic/decisions';
import { newExperiment, startExperiment, weekCondition, retireLegacyExperiments, OPEN_TEMPLATES } from '../src/logic/experiments';
import { analyzeWeekly, boardCsv } from '../src/logic/analysis';
import type { AppState } from '../src/logic/types';

const ok = (c: boolean, m: string) => { console.log(c ? 'OK ' : 'FALLA', m); if (!c) process.exitCode = 1; };
const now = new Date(2026, 11, 15, 10);
const today = dayKey(now);
let st: AppState = defaultState();
const items = boardItems(st);
ok(items.length === 12, `12 casillas (${items.length}): ${items.map((i) => i.label).join(', ')}`);
ok(items[0].id === 'ex:sentadilla' && items[3].kind === 'habito', 'ejercicios primero');

// ciclo de una casilla de ejercicio
const sq = items[0];
const before = markOf(st, sq, today);
console.log('  sentadilla hoy (de Loop?):', before);
let s1 = st;
const seq: string[] = [];
let m = markOf(s1, sq, '2026-12-20');
for (let i = 0; i < 4; i++) { m = NEXT_MARK[m]; s1 = setMark(s1, sq, '2026-12-20', m, now); seq.push(markOf(s1, sq, '2026-12-20') || 'vacío'); }
ok(seq.join('>') === 'ok>no>skip>vacío', `ciclo ejercicio ${seq.join('>')}`);
ok(s1.logs.length === 0 && !s1.marks?.['ex:sentadilla'], 'al volver a vacío no queda nada');
const s2 = setMark(st, sq, '2026-12-20', 'ok', now);
ok(s2.logs.length === 1 && s2.logs[0].sets[0].amount === 21 && s2.logs[0].source === 'tablero', 'hecho = snack de 21');

// hábito
const h = items.find((i) => i.kind === 'habito')!;
let s3 = setMark(st, h, '2026-12-20', 'ok', now);
ok(s3.habits.find((x) => `h:${x.id}` === h.id)!.days.includes('2026-12-20'), 'hábito ok guarda el día');
s3 = setMark(s3, h, '2026-12-20', 'no', now);
ok(!s3.habits.find((x) => `h:${x.id}` === h.id)!.days.includes('2026-12-20') && s3.marks![h.id]['2026-12-20'] === 'no', 'hábito no: saca día y marca');

// día importado de Loop: vacío forzado
const loopDay = (st.habits.find((x) => `h:${x.id}` === h.id)!.days.slice(-1)[0]);
const s4 = setMark(st, h, loopDay, '', now);
ok(markOf(s4, h, loopDay) === '', 'hábito de Loop a vacío');

// todo verde
let s5 = st;
for (const it of items) s5 = setMark(s5, it, '2026-12-21', 'ok', now);
s5 = setMark(s5, items[5], '2026-12-21', 'skip', now);
const b = dayBoard(s5, '2026-12-21');
ok(b.allGreen && b.closed && b.ok === 11 && b.counted === 11, `todo verde con un salteado (${b.ok} de ${b.counted})`);
const b2 = dayBoard(setMark(s5, items[2], '2026-12-21', 'no', now), '2026-12-21');
ok(!b2.allGreen && b2.closed, 'con un no: cerrado, no todo verde');

// aviso de la noche
let p = planDecisions(st, now);
ok(p.length === 3 && p.every((x) => new Date(x.at).getHours() === 21) && p[0].avisado, `3 avisos a las 21 (${p.map((x) => x.motivo).join(',')})`);
let full = st;
for (const it of items) full = setMark(full, it, today, 'ok', now);
p = planDecisions(full, now);
ok(p[0].motivo === 'dia_completo' && !p[0].avisado && p[1].avisado, 'sin aviso hoy si no quedan casillas vacías');
p = planDecisions(st, new Date(2026, 11, 15, 22));
ok(p.length === 2 && p[0].date === '2026-12-16', 'pasadas las 21, empieza mañana');
const paused = { ...st, settings: { ...st.settings, pausedUntil: new Date(2026, 11, 17, 0).getTime() } };
p = planDecisions(paused, now);
ok(p[0].motivo === 'pausa' && p[1].motivo === 'pausa' && p[2].avisado, 'silenciar 2 días');

// experimento noche
const e = newExperiment('noche', 'Con aviso más verde', now, 'n1');
e.seed = 99;
let se = startExperiment(st, e);
ok(e.start === '2026-12-21', `noche empieza el lunes ${e.start}`);
const days = [0, 7, 14, 21].map((k) => addDaysKey('2026-12-21', k));
const conds = days.map((d) => weekCondition(e, d));
p = planDecisions(se, new Date(2026, 11, 21, 10));
ok(p[0].expId === 'n1' && (conds[0] === 1 ? p[0].motivo === 'sin_aviso_experimento' : p[0].avisado), `semana 1 condición ${conds[0]} respetada`);
// simulación: con aviso 80% verde, sin aviso 50%
const sim = (s0: AppState) => {
  let s = s0;
  const its = boardItems(s);
  for (let w = 0; w < 12; w++) for (let d = 0; d < 7; d++) {
    const date = addDaysKey('2026-12-21', w * 7 + d);
    const c = weekCondition(e, date);
    its.forEach((it, i) => { s = setMark(s, it, date, ((i * 7 + d * 3) % 10) < (c === 0 ? 8 : 5) ? 'ok' : 'no', now); });
  }
  return s;
};
se = sim(se);
const r = analyzeWeekly(se.experiments![0], se, new Date(2027, 2, 20));
console.log('  ', r.summary, 'p=', r.p);
ok(r.verdict === 'clara' && r.arms[0].value > r.arms[1].value, '12 semanas 80% vs 50% → diferencia clara');

// legacy
const legacy = startExperiment(st, newExperiment('aviso', 'x', now, 'old'));
const ret = retireLegacyExperiments(legacy, now);
ok(ret.experiments![0].status === 'cerrado', 'experimento por hora de la v1.2 se cierra solo');
ok(OPEN_TEMPLATES().map((t) => t.template).join(',') === 'mosaico,noche', 'plantillas abiertas: mosaico, noche');

// estadísticas
const lec = items.find((i) => i.label.toLowerCase().includes('lectura'))!;
const stt = itemStats(st, lec, today);
console.log('  Lectura:', JSON.stringify(stt));
ok(stt.total > 400, 'total de Lectura importado');
console.log('  puntaje sentadilla', loopScore(st, sq, today), 'verdes 30d', allGreenDays(st, today));
ok(boardTarget({ ...st, settings: { ...st.settings, travelUntil: '2026-12-31' } }, today, 'menton') === 10, 'viaje: mentón sin mínimo usa su objetivo');
ok(itemSub(st, items[1], today) === '60 s', `sub malasana "${itemSub(st, items[1], today)}"`);
ok(boardCsv(st, now).split('\n').length > 100, 'CSV del tablero');

// progresión sigue: 7 días hechos → +1
let sp: AppState = { ...st, lastProgressionWeek: '2026-W50' };
for (let d = 0; d < 7; d++) sp = setMark(sp, sq, addDaysKey('2026-12-14', d), 'ok', now);
sp = applyWeekly(sp, new Date(2026, 11, 22, 9));
ok(sp.exercises.sentadilla.dailyTarget === 22, `progresión 21 → ${sp.exercises.sentadilla.dailyTarget}`);
