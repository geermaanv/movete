// Prueba del editor de texto de hábitos y ejercicios (v1.5).
// Uso: npx tsx pruebas/v15_editor.ts
import { defaultState, applyWeekly, minimumOf } from '../src/logic/plan';
import { boardItems, itemSub, setMark } from '../src/logic/board';
import { applyText, parseText, toText } from '../src/logic/catalogo';
import type { AppState } from '../src/logic/types';

let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const now = new Date(2026, 11, 16, 10);
const today = '2026-12-16';
const s0: AppState = defaultState();
const order = (s: AppState) => boardItems(s).map((i) => i.id);
const txt = toText(s0, order(s0));
console.log(txt);

// Ida y vuelta sin cambios.
const r0 = applyText(s0, txt, today, now);
ok(r0.errors.length === 0, 'el texto exportado se vuelve a leer sin errores ' + JSON.stringify(r0.errors));
ok(JSON.stringify(boardItems(r0.state).map((i) => [i.id, i.label])) === JSON.stringify(boardItems(s0).map((i) => [i.id, i.label])), 'mismo tablero tras ida y vuelta');
ok(toText(r0.state, order(r0.state)) === txt, 'el texto queda igual');
ok(r0.state.exercises.sentadilla.dailyTarget === 21 && minimumOf(r0.state, 'sentadilla') === 5, 'sentadilla 21, mínimo 5');

// Formato del usuario.
const p = parseText('Sentadillas: rep, 21 , +1,  semana, físico\nSin pan: sí/no, alimentación\nPasos: pasos, 8000, físico\nLectura: min, 20\nCon yogur\n> con frutas');
ok(p.errors.length === 0, 'formato del usuario sin errores ' + JSON.stringify(p.errors));
const [sq, sp, pa, le, yo] = p.lines;
ok(sq.unit === 'rep' && sq.target === 21 && sq.inc === 1 && sq.group === 'físico', 'Sentadillas: rep, 21, +1, semana, físico');
ok(!sp.unit && sp.group === 'alimentación', 'Sin pan: sí/no, alimentación');
ok(pa.unit === 'pasos' && pa.target === 8000 && pa.group === 'físico', 'Pasos: pasos, 8000, físico');
ok(le.unit === 'min' && le.target === 20 && !le.group, 'Lectura: min, 20');
ok(!yo.unit && yo.how === 'con frutas', 'Con yogur (sí/no) con cómo se hace');

// Errores.
const bad = (t: string, re: RegExp, m: string) => { const e = applyText(s0, t, today, now).errors; ok(e.some((x) => re.test(x.msg)), m + ': ' + e.map((x) => x.msg).join(' | ')); };
bad('Sentadillas: rep, 22, +1, semana, físico [ex:sentadilla]', /sube solo/, 'el objetivo de un ejercicio no se sube a mano');
{ const r = applyText(s0, 'Sentadillas: rep, 18, +1, semana, mín 5, físico [ex:sentadilla]', today, now); ok(r.errors.length === 0 && r.state.exercises.sentadilla.dailyTarget === 18, 'bajar el objetivo a mano sí se puede'); }
bad('Sentadillas: rep, 22, +5, semana [ex:sentadilla]', /como mucho \+2/, 'tope de incremento');
bad('Sentadillas: seg, 21 [ex:sentadilla]', /se cuenta en rep/, 'unidad del ejercicio');
bad('Pasos: pasos, 8000, +500, día', /por semana/, 'solo semana');
bad('Sin pan: sí/no, 3', /no lleva cantidad/, 'sí/no con cantidad');
bad('Lectura: min, 20, mín 30', /mínimo no puede/, 'mínimo mayor que cantidad');
bad('Algo [h:noexiste]', /No existe/, 'id inventado');
bad('A: rep, 1 [ex:sentadilla]\nB: rep, 1 [ex:sentadilla]', /dos veces/, 'id repetido');

// Cambios: renombrar, nuevo, archivar, reordenar, desactivar ejercicio.
const lines = txt.trim().split('\n');
const iPan = lines.findIndex((l) => l.startsWith('Sin pan'));
const edited = [lines[iPan].replace('Sin pan: sí/no', 'Sin harinas: sí/no, alimentación'), ...lines.filter((_, i) => i !== iPan && !lines[i].startsWith('Mentón') && !lines[i].startsWith('Tai Chi')), 'Con yogur: sí/no, alimentación', 'Pasos 2: pasos, 8000, +500, semana, mín 3000, físico'].join('\n');
const r1 = applyText(s0, edited, today, now);
ok(r1.errors.length === 0, 'texto editado sin errores ' + JSON.stringify(r1.errors));
const b1 = boardItems(r1.state);
ok(b1[0].label === 'Sin harinas', 'renombrado y primero en el tablero');
const sh = r1.state.habits.find((h) => h.name === 'Sin harinas')!;
ok(sh.days.length === s0.habits.find((h) => h.name === 'Sin pan')!.days.length, 'renombrar conserva el historial');
ok(!b1.some((i) => i.label === 'Mentón') && r1.state.exercises.menton.enabled === false, 'sin línea = ejercicio desactivado');
ok(r1.state.habits.find((h) => h.name === 'Tai Chi')!.archived, 'sin línea = hábito archivado (historial intacto)');
ok(b1[b1.length - 1].label === 'Pasos 2' && itemSub(r1.state, b1[b1.length - 1], today) === '8000 pasos', 'hábito nuevo numérico: ' + itemSub(r1.state, b1[b1.length - 1], today));
ok(toText(r1.state, order(r1.state)).includes('# Tai Chi: sí/no'), 'archivado vuelve como # en el texto');
ok(toText(r1.state, order(r1.state)).includes('# Mentón: rep, 10'), 'ejercicio desactivado vuelve como #');

// Reactivar con quitar el #.
const r2 = applyText(r1.state, toText(r1.state, order(r1.state)).replace('# Mentón:', 'Mentón:'), today, now);
ok(r2.errors.length === 0 && r2.state.exercises.menton.enabled, 'sacar el # reactiva el ejercicio');

// Sin incremento: el ejercicio no sube. Sin mínimo: no hay mínimo.
const r3 = applyText(s0, txt.replace(/Sentadillas: rep, 21, \+1, semana, mín 5/, 'Sentadillas: rep, 21'), today, now);
ok(r3.errors.length === 0 && r3.state.exercises.sentadilla.inc === 0 && minimumOf(r3.state, 'sentadilla') === undefined, 'sin incremento ni mínimo');

// Hábito numérico con incremento: sube si la semana se cumplió 5 de 7 días (2.0).
let w = r1.state;
const p2 = boardItems(w).find((i) => i.label === 'Pasos 2')!;
for (const d of ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10']) w = setMark(w, p2, d, 'ok', now);
const w4 = applyWeekly({ ...w, lastProgressionWeek: '2026-W50' }, new Date(2026, 11, 14, 9));
ok(w4.habits.find((h) => h.name === 'Pasos 2')!.target === 8000, 'pasos no suben con 4 días cumplidos');
w = setMark(w, p2, '2026-12-11', 'ok', now);
w = { ...w, lastProgressionWeek: '2026-W50' };
w = applyWeekly(w, new Date(2026, 11, 14, 9));
ok(w.habits.find((h) => h.name === 'Pasos 2')!.target === 8500, 'pasos suben +500 tras 5 días cumplidos');

console.log(fails ? fails + ' fallas' : 'todo OK');
process.exit(fails ? 1 : 0);
