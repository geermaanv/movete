// Prueba de la lógica v1.4 en la app (dato del día, hitos, tarjetas, métricas, anclas).
// Uso: npx tsx pruebas/v14_motivacion.ts
import { defaultState } from '../src/logic/plan';
import { boardItems, dayBoard, setMark, okDays, tileText, yearStat } from '../src/logic/board';
import { counterLook, dayTarget, detailMetrics, hoyCards, nextHitos, reveal, typicalDay, tipFor, nextHitoOf, factsOf } from '../src/logic/motivacion';
import { diffEvents } from '../src/logic/events';
import { addDaysKey } from '../src/logic/dates';
import type { AppState } from '../src/logic/types';

let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const now = new Date(2026, 11, 15, 10); // martes
const today = '2026-12-15';
let s: AppState = defaultState();
const items = boardItems(s);
ok(items.length > 0, 'tablero: ' + items.map((i) => i.label).join(', '));
ok(items.every((it) => !!factsOf(s, it) || it.kind === 'ejercicio'), 'todos los hábitos tienen datos: ' + items.filter((it) => !factsOf(s, it)).map((i) => i.label).join(','));

const typ = typicalDay(s, today, items);
let b = dayBoard(s, today, items);
const target = dayTarget(s, today, b, items);
ok(target >= 1 && target <= b.counted, `día típico ${typ}, meta ${target} de ${b.counted}`);
ok(counterLook(b, target).bg === '#e3e1da', 'contador gris al arrancar');
ok(hoyCards(s, today).filter((c) => c.kind !== 'inicio').length === 0, 'sin tarjetas al arrancar');
ok(reveal(s, today) === s, 'reveal sin cambios devuelve el mismo estado');

// Marcar en verde hasta la meta.
for (let i = 0; i < target - 1; i++) s = reveal(setMark(s, items[i], today, 'ok', now), today);
b = dayBoard(s, today, items);
ok(!s.reveals?.[today]?.dato && counterLook(b, target).bg === '#e3e1da', `con ${b.ok} sigue gris y sin dato`);
const prev = s;
s = reveal(setMark(s, items[target - 1], today, 'ok', now), today);
b = dayBoard(s, today, items);
ok(!!s.reveals?.[today]?.dato && counterLook(b, target).bg === '#2f9e6b', `con ${b.ok} (meta) verde y dato destapado: ${s.reveals?.[today]?.dato}`);
const cards = hoyCards(s, today);
const dato = cards.find((c) => c.kind === 'dato');
ok(!!dato && dato.bg === '#2f9e6b' && /Fuente/.test(dato.src) && /de los últimos 30 días/.test(dato.mine), 'tarjeta Dato del día: ' + dato?.mine);
ok(diffEvents(prev, s).some((e) => e.tipo === 'dato_destapado'), 'evento dato_destapado');
ok(reveal(s, today) === s, 'el dato no cambia una vez destapado');

// Un "no" muestra la tarjeta.
const noIt = items[items.length - 1];
s = reveal(setMark(s, noIt, today, 'no', now), today);
const cn = hoyCards(s, today).find((c) => c.kind === 'no');
ok(!!cn && cn.kicker === 'Un día que no', 'tarjeta Un día que no: ' + cn?.mine);
ok(tipFor(s, noIt, today, 'no').kicker === 'Un día que no' && tipFor(s, items[0], today, 'ok').kicker === 'Para sostenerlo', 'dato del detalle según la marca');

// Todo verde: segundo dato y contador negro.
for (const it of items) s = reveal(setMark(s, it, today, 'ok', now), today);
b = dayBoard(s, today, items);
const c2 = hoyCards(s, today);
ok(b.allGreen && counterLook(b, target).bg === '#1d1d1b' && counterLook(b, target).text.startsWith('✓'), 'contador negro con ✓ en todo verde');
ok(c2.some((c) => c.kind === 'dato2' && c.bg === '#1d1d1b') && !c2.some((c) => c.kind === 'no'), 'segundo dato; sin "un día que no": ' + c2.map((c) => c.kicker).join(' | '));

// Ayer "no" → tarjeta hoy si esa casilla no está en verde hoy.
let y = setMark(defaultState(), items[0], addDaysKey(today, -1), 'no', now);
ok(hoyCards(y, today).some((c) => c.kind === 'no'), 'el "no" de ayer se ve hoy');
y = setMark(y, items[0], today, 'ok', now);
ok(!hoyCards(y, today).some((c) => c.kind === 'no'), '...y no si hoy ya está en verde');

// Comienzo: lunes.
ok(hoyCards(defaultState(), '2026-12-14').some((c) => c.kind === 'inicio') && !hoyCards(defaultState(), today).some((c) => c.kind === 'inicio'), 'Comienzo el lunes, no el martes');

// Hitos: próximos 4 y hito cuando el total cae justo.
const nh = nextHitos(defaultState(), 4);
ok(nh.length === 4 && nh.every((n, i) => i === 0 || n.left >= nh[i - 1].left), 'próximos hitos: ' + nh.map((n) => `${n.label} día ${n.day} (${n.left})`).join(', '));
const it0 = items.find((i) => i.id === nh[0].itemId)!;
let h = defaultState();
let d = addDaysKey(today, -1), guard = 0;
while (guard < nh[0].left - 1) { // completar días anteriores sin verde
  while (okDays(h, it0).has(d)) d = addDaysKey(d, -1);
  h = setMark(h, it0, d, 'ok', now); guard++;
}
h = setMark(h, it0, today, 'ok', now);
ok(hoyCards(h, today).some((c) => c.kind === 'hito' && c.kicker.includes(`día ${nh[0].day}`)), `hito de ${it0.label} al llegar a ${nh[0].day}`);
ok(!!nextHitoOf(defaultState(), it0), 'próximo hito en el detalle');

// Métricas del detalle (sentadillas, con historial de Loop).
const sq = items.find((i) => i.refId === 'sentadilla')!;
const m = detailMetrics(defaultState(), sq, today);
ok(m.months.length === 12 && m.weekdays.length === 7 && m.runs.length > 0, `métricas: vs mes ${m.vsMonth}, tramos ${m.runs.map((r) => r.n).join(',')}`);
ok(m.months.reduce((a, x) => a + x.days, 0) === [...okDays(defaultState(), sq)].filter((x) => x > '2025-12-31').length, 'días por mes suman el total del año: ' + m.months.map((x) => x.label + ' ' + x.days).join(' '));
ok(/lo hacés/.test(m.weekdayText), m.weekdayText);

// Ancla: evento al cambiar.
const a1: AppState = { ...defaultState(), anchors: { [sq.id]: 'después del café' } };
ok(diffEvents(defaultState(), a1).some((e) => e.tipo === 'ancla'), 'evento ancla');

// Casilla: "21 / % del año - veces del año".
{
  const s0 = defaultState();
  const sq0 = boardItems(s0)[0];
  const y0 = yearStat(s0, sq0, today);
  ok(tileText(s0, sq0, today) === `21 / ${y0.pct}% - ${y0.n}`, 'casilla: ' + tileText(s0, sq0, today));
  const s1 = setMark(s0, sq0, today, 'ok', now);
  ok(yearStat(s1, sq0, today).n === y0.n + 1, 'marcar hoy suma una vez');
  const s2 = setMark(s0, sq0, addDaysKey(today, -1), 'skip', now);
  ok(yearStat(s2, sq0, today).pct >= y0.pct, 'un salteado no baja el %');
  ok(/^\d+% - \d+$/.test(tileText(s0, boardItems(s0).find((i) => i.label.startsWith('Pasos'))!, today)), 'hábito sin cantidad: solo % - veces');
  ok(/^\d+% - \d+$/.test(tileText(s0, boardItems(s0).find((i) => i.label === 'Sin pan')!, today)), 'sin "evitar" en la casilla: ' + tileText(s0, boardItems(s0).find((i) => i.label === 'Sin pan')!, today));
}

console.log(fails ? fails + ' fallas' : 'todo OK');
process.exit(fails ? 1 : 0);
