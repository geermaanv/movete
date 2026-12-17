// Prueba del estado 2.0 (src/logic/estado2.ts): migración, fotos de roles, cambios y repetición con el historial real.
// Uso: npx tsx pruebas/v20_estado.ts
import { defaultState } from '../src/logic/plan';
import { boardItems, markOf, setMark, itemById } from '../src/logic/board';
import { addDaysKey } from '../src/logic/dates';
import { nuevoHabito, cambiar, contestarRepaso, crear, hayRepasoDelMes, preguntasSoltar, dia2De, habitosDelDia, migrar, resumenDelDia, responder, rolesDelDia, tomarFoto } from '../src/logic/estado2';
import { lugares } from '../src/logic/dia';
import { ajustar, ajustesDe } from '../src/logic/ajustes2';
import { cambioEn30, formatoValor, guardarValor, quitarValor, serieValores, ultimoAntes, valorDe } from '../src/logic/valores2';

let fails = 0;
const ok = (c: boolean, m: string) => { if (!c) { fails++; console.log('FALLA', m); } else console.log('OK  ', m); };

const s0 = defaultState();
const antes = JSON.stringify(s0);
let e = migrar(s0, '2026-12-17');
ok(JSON.stringify(s0) === antes, 'migrar no modifica el estado (ni marcas ni historial)');
const l = lugares(e.habitos);
ok(l.focos === 4 && l.extras === 5 && l.focosLibres === 0 && l.extrasLibres === 1, 'arranca con 4 focos y 5 extras (1 lugar libre de extra)');
ok(e.habitos.filter((h) => h.porPreguntar).map((h) => h.nombre).sort().join() === 'Meditación,Tai Chi', 'Meditación y Tai Chi quedan por preguntar, fuera de la grilla');
ok(!e.habitos.some((h) => h.id === 'ex:menton'), 'los ejercicios congelados del catálogo no entran');
ok(dia2De(s0, '2026-12-17').habitos.length === e.habitos.length, 'dia2De migra si no hay estado guardado');

// Repetición con el historial real: mismos 30 días que el prototipo (16-nov a 15-dic)
const dist = [0, 0, 0, 0, 0]; let buenos = 0;
for (let d = '2026-11-16'; d <= '2026-12-15'; d = addDaysKey(d, 1)) { const n = resumenDelDia(s0, e, d).nivel; dist[n]++; if (n >= 3) buenos++; }
console.log('distribución', JSON.stringify(dist), 'buenos', buenos);
ok(JSON.stringify(dist) === '[2,0,11,13,4]' && buenos === 17, 'el estado real da la misma distribución que el prototipo [2,0,11,13,4] y 17 días buenos');

// Fotos de roles: cambiar roles después no recalcula días pasados
const dia = '2026-12-10';
const r0 = resumenDelDia(s0, e, dia).puntos;
e = tomarFoto(e, dia);
const rBici = cambiar(e, 'h:loop_56', 'abandonado', '2026-12-17'); // suelto un foco
ok(rBici.ok, 'soltar un foco se puede');
ok(resumenDelDia(s0, rBici.e, dia).puntos === r0, 'el día con foto no cambia al cambiar los roles');
ok(rolesDelDia(rBici.e, dia)['h:loop_56'] === 'foco', 'la foto conserva el rol viejo');
const otro = '2026-12-12';
ok(rolesDelDia(rBici.e, otro)['h:loop_56'] === undefined, 'un día sin foto usa los roles actuales');

// Topes y lugar libre
ok(!cambiar(e, 'h:loop_44', 'foco', '2026-12-17').ok, 'no entra un quinto foco');
const c = crear(rBici.e, 'nuevo', 'Caminar', 'foco');
ok(c.ok && lugares(c.e.habitos).focos === 4, 'el hábito nuevo ocupa el lugar libre de foco');
ok(!crear(e, 'x', 'Otro', 'foco').ok, 'sin lugar libre no se crea');

// "¿lo soltás?"
let q = responder(e, 'h:loop_44', 'todavia', '2026-12-17');
ok(q.e.respuestas.total === 1 && q.e.habitos.find((h) => h.id === 'h:loop_44')?.porPreguntar === true, '"todavía no" cuenta y deja la pregunta');
q = responder(q.e, 'h:loop_44', 'incorporado', '2026-12-17');
const m = q.e.habitos.find((h) => h.id === 'h:loop_44')!;
ok(q.e.respuestas.total === 2 && m.estado === 'incorporado' && !m.porPreguntar && m.archivadoEl === '2026-12-17', 'incorporar cierra la pregunta y archiva con fecha');
ok(q.e.respuestas.porHabito['h:loop_44'] === 2, 'las respuestas se cuentan por hábito');

// Marcar desde el tablero se ve en el día 2.0
const hoy = '2026-12-17';
let s1 = s0;
for (const id of ['ex:sentadilla', 'h:loop_56', 'h:loop_26', 'h:loop_32', 'h:loop_43']) s1 = setMark(s1, itemById(s1, id)!, hoy, 'ok', new Date(hoy + 'T12:00:00'));
const rs = resumenDelDia(s1, e, hoy);
ok(rs.puntos === 7 && rs.nivel === 4, '2 focos y 3 extras marcados dan 7 puntos y celeste (' + rs.puntos + ')');
s1 = setMark(s1, itemById(s1, 'h:loop_50')!, hoy, 'skip');
ok(resumenDelDia(s1, e, hoy).puntos === 7 && habitosDelDia(s1, e, hoy).find((h) => h.id === 'h:loop_50')?.salteado === true, 'salteado no suma ni resta');
ok(boardItems(s0).length > 0, 'el tablero sigue leyendo igual');

// Ciclo del toque de Hoy 2.0: sin marcar -> hecho -> salteado -> sin marcar, con foto de roles del día
{
  const it = itemById(s0, 'h:loop_26')!, dia = '2026-12-18', ahora = new Date(dia + 'T12:00:00');
  const sig: Record<string, 'ok' | 'no' | 'skip' | ''> = { '': 'ok', ok: 'no', no: 'skip', skip: '' };
  let st = s0;
  const marcas: string[] = [];
  for (let i = 0; i < 4; i++) { st = setMark(st, it, dia, sig[markOf(st, it, dia)], ahora); marcas.push(markOf(st, it, dia) || 'vacío'); }
  ok(marcas.join() === 'ok,no,skip,vacío', 'el toque recorre hecho, no, salteado y sin marcar (' + marcas.join() + ')');
  ok(resumenDelDia(setMark(s0, it, dia, 'no', ahora), dia2De(s0, dia), dia).hechos === 0, '"no" no suma puntos');
  const f = tomarFoto(dia2De(st, dia), dia);
  ok(f.fotos[dia]['h:loop_26'] === 'extra' && Object.keys(f.fotos[dia]).length === 9, 'la foto del día guarda los 9 roles');
  ok(tomarFoto(f, dia) === f, 'tomar la foto dos veces no la cambia');
}

// Tarjetas de arriba: repaso del mes y "¿lo soltás?"
{
  const hoy = '2026-12-16';
  const e0 = migrar(s0, hoy);
  ok(!hayRepasoDelMes(e0, hoy) && hayRepasoDelMes(e0, '2027-01-01'), 'el repaso del mes aparece al empezar un mes nuevo');
  ok(!hayRepasoDelMes(contestarRepaso(e0, '2027-01-01'), '2027-01-20'), 'contestado el repaso, no vuelve en ese mes');
  const ps = preguntasSoltar(s0, e0, hoy).map((p) => p.nombre).sort().join();
  ok(ps === 'Meditación,Tai Chi', 'preguntan por Meditación y Tai Chi (' + ps + ')');
  const t1 = responder(e0, 'h:loop_44', 'todavia', hoy);
  ok(!preguntasSoltar(s0, t1.e, hoy).some((p) => p.id === 'h:loop_44'), '"todavía no" calla la pregunta por 4 semanas');
  ok(preguntasSoltar(s0, t1.e, '2027-01-20').some((p) => p.id === 'h:loop_44'), 'y vuelve a aparecer pasadas 4 semanas');
}
// Ajustes del detalle
{
  const sq = ajustesDe(s0, 'ex:sentadilla')!;
  ok(sq.catalogo && sq.tipo === 'num' && sq.cant === 21 && sq.inc === 1 && sq.maxInc === 2, 'sentadillas: cantidad 21, +1, tope de incremento 2');
  ok(!ajustar(s0, 'ex:sentadilla', { cant: 22 }).ok, 'la cantidad de un ejercicio del catálogo no sube a mano');
  const baja = ajustar(s0, 'ex:sentadilla', { cant: 18 });
  ok(baja.ok && baja.state.exercises.sentadilla.dailyTarget === 18, 'baja a mano');
  ok(!ajustar(s0, 'ex:sentadilla', { inc: 3 }).ok && ajustar(s0, 'ex:sentadilla', { inc: 2 }).ok, 'incremento hasta 2 veces el del catálogo');
  ok(!ajustar(s0, 'ex:malasana', { tipo: 'yn' }).ok, 'un ejercicio del catálogo no pasa a Sí/No');
  ok(ajustesDe(s0, 'ex:malasana')!.cant === 60 && ajustesDe(s0, 'ex:malasana')!.inc === 10 && ajustesDe(s0, 'ex:malasana')!.unidad === 's', 'malasana: 60 s, +10');
  const yn = ajustesDe(s0, 'h:loop_26')!;
  ok(yn.tipo === 'yn' && !yn.catalogo, 'lectura es Sí/No');
  const num = ajustar(s0, 'h:loop_26', { tipo: 'num', cant: 20, inc: 5 });
  ok(num.ok && ajustesDe(num.state, 'h:loop_26')!.tipo === 'num' && ajustesDe(num.state, 'h:loop_26')!.cant === 20, 'un hábito pasa a Cantidad y sube a mano');
  const vuelta = ajustar(num.state, 'h:loop_26', { tipo: 'yn' });
  ok(vuelta.ok && ajustesDe(vuelta.state, 'h:loop_26')!.tipo === 'yn', 'y vuelve a Sí/No');
  ok(vuelta.ok && vuelta.state.habits.find((h) => h.id === 'loop_26')!.days.length === s0.habits.find((h) => h.id === 'loop_26')!.days.length, 'cambiar los ajustes no toca el historial');
  const g = ajustar(s0, 'h:loop_26', { grupo: 'mente' });
  ok(g.ok && ajustesDe(g.state, 'h:loop_26')!.grupo === 'mente', 'grupo');
}
// Hábito nuevo: ocupa un lugar libre y aparece en el tablero
{
  const hoy = '2026-12-16';
  const sin = nuevoHabito(s0, 'Caminar', 'extra', hoy);
  ok(sin.ok && sin.state.dia2!.habitos.some((h) => h.nombre === 'Caminar' && h.estado === 'extra') && boardItems(sin.state).some((i) => i.label === 'Caminar'), 'un hábito nuevo entra al lugar libre de extra y al tablero');
  { const c = nuevoHabito(s0, 'Cintura', 'dato', hoy, 'cm'); ok(c.ok && c.state.habits.some((x) => x.name === 'Cintura' && x.valor?.unit === 'cm'), 'dato nuevo con la unidad elegida (cm)'); }
  ok(!nuevoHabito(s0, 'Otro', 'foco', hoy).ok, 'sin lugar libre de foco no se crea');
  ok(!nuevoHabito(s0, '  ', 'extra', hoy).ok, 'sin nombre no se crea');
  const dos = nuevoHabito(sin.state, 'Otro más', 'extra', hoy);
  ok(!dos.ok && dos.state.habits.length === sin.state.habits.length, 'el segundo extra no entra (6 de 6)');
}
// Retirar lo viejo no pierde datos: con todos los campos opcionales cargados, la 2.0 solo agrega dia2
{
  const hoy = '2026-12-16';
  let st = defaultState();
  st = { ...st, marks: { 'h:loop_26': { '2026-12-01': 'no' } }, reveals: { '2026-12-01': { dato: 'x' } }, anchors: { 'h:loop_26': 'después del café' }, order: ['h:loop_26'], experiments: [], skipped: [{ date: '2026-12-01', slot: 1 }] };
  const antes = JSON.stringify(st);
  let e1 = migrar(st, hoy);
  e1 = tomarFoto(e1, hoy);
  const r = cambiar(e1, 'h:loop_56', 'abandonado', hoy);
  const despues = JSON.stringify({ ...st, dia2: r.e });
  const sin = { ...JSON.parse(despues) }; delete sin.dia2;
  ok(JSON.stringify(sin) === antes, 'marcas, datos del día, anclas, orden, experimentos, snacks y días de hábitos quedan igual');
}
// Datos: hábitos de tipo Valor (peso, cintura), sin puntos y sin tope
{
  const hoy = '2026-12-16';
  let st = s0;
  const a = nuevoHabito(st, 'Peso', 'dato', hoy); st = a.state;
  const b = nuevoHabito(st, 'Cintura', 'dato', hoy); st = b.state;
  ok(a.ok && b.ok, 'se crean datos sin lugar libre ni tope');
  const c = nuevoHabito(st, 'Otro dato', 'dato', hoy); st = c.state;
  const e1 = st.dia2!;
  ok(c.ok && e1.habitos.filter((h) => h.estado === 'dato').length === 3 && lugares(e1.habitos).focos === 4 && lugares(e1.habitos).extras === 5, 'datos no usan lugares de foco ni de extra');
  const peso = boardItems(st).find((i) => i.label === 'Peso')!;
  ok(ajustesDe(st, peso.id)!.tipo === 'val' && ajustesDe(st, peso.id)!.unidad === 'kg' && ajustesDe(st, peso.id)!.paso === 0.1, 'un dato nuevo es de tipo Valor en kg con paso 0,1');
  const ahora = new Date(hoy + 'T12:00:00');
  st = guardarValor(st, peso, '2026-12-10', 83.2, ahora);
  st = guardarValor(st, peso, '2026-12-16', 82.4, ahora);
  ok(valorDe(st, peso.id, '2026-12-16') === 82.4 && markOf(st, peso, '2026-12-16') === 'ok', 'guardar un valor lo marca como hecho');
  ok(ultimoAntes(st, peso.id, '2026-12-16')?.valor === 83.2 && serieValores(st, peso.id).length === 2, 'último valor anterior y serie');
  const cam = cambioEn30(st, peso.id, hoy, addDaysKey);
  ok(cam?.ultimo.valor === 82.4 && cam?.cambio === null, 'sin un valor de hace 30 días no hay cambio');
  st = guardarValor(st, peso, '2026-11-10', 84, ahora);
  ok(cambioEn30(st, peso.id, hoy, addDaysKey)?.cambio === -1.6, 'cambio en 30 días: 82,4 menos 84 = -1,6');
  ok(formatoValor(82.4, 'kg') === '82,4 kg' && formatoValor(90, 'cm') === '90,0 cm', 'formato con coma decimal');
  // el dato no suma: ni siquiera cargado en un día con focos y extras
  const base = resumenDelDia(st, st.dia2!, '2026-12-16');
  ok(!habitosDelDia(st, st.dia2!, '2026-12-16').some((h) => h.id === peso.id), 'el dato no entra al cálculo del día (' + base.puntos + ' puntos)');
  st = quitarValor(st, peso, '2026-12-16', ahora);
  ok(valorDe(st, peso.id, '2026-12-16') === undefined && markOf(st, peso, '2026-12-16') === '', 'quitar el valor lo deja sin marcar');
  ok(valorDe(st, peso.id, '2026-12-10') === 83.2, 'y no toca los otros días');
  // pasar un foco a dato libera el lugar; un dato vuelve a extra si hay lugar
  const r1 = cambiar(st.dia2!, 'h:loop_56', 'dato', hoy);
  ok(r1.ok && lugares(r1.e.habitos).focosLibres === 1, 'un foco pasado a dato libera su lugar');
  const r2 = cambiar(r1.e, 'h:loop_56', 'foco', hoy);
  ok(r2.ok && r2.e.habitos.find((h) => h.id === 'h:loop_56')!.estado === 'foco', 'y vuelve a foco si hay lugar');
  ok(!cambiar(st.dia2!, peso.id, 'foco', hoy).ok, 'un dato no entra a foco con los 4 focos ocupados');
  // ajustes: tipo Valor en un hábito existente y de vuelta
  const v = ajustar(s0, 'h:loop_26', { tipo: 'val', unidad: 'cm', paso: 0.5 });
  ok(v.ok && ajustesDe(v.state, 'h:loop_26')!.tipo === 'val' && ajustesDe(v.state, 'h:loop_26')!.unidad === 'cm' && ajustesDe(v.state, 'h:loop_26')!.paso === 0.5, 'un hábito pasa a Valor con unidad y paso');
  const v2 = ajustar(v.state, 'h:loop_26', { tipo: 'yn' });
  ok(v2.ok && ajustesDe(v2.state, 'h:loop_26')!.tipo === 'yn', 'y vuelve a Sí o No');
  // los datos sobreviven a una vuelta por JSON (guardado)
  const vuelta = JSON.parse(JSON.stringify(st));
  ok(valorDe(vuelta, peso.id, '2026-12-10') === 83.2 && vuelta.dia2.habitos.some((h: { estado: string }) => h.estado === 'dato'), 'valores y estado dato se guardan y se leen');
}
console.log(fails ? '\n' + fails + ' fallas' : '\ntodo OK'); process.exit(fails ? 1 : 0);
