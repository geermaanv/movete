// Prueba del plan del día y de los avisos opcionales (src/logic/plan2.ts). Uso: npx tsx pruebas/v21_plan.ts
import { boardItems, setMark } from '../src/logic/board';
import { migrar } from '../src/logic/estado2';
import { activarAvisos, franja, procesarAvisos, propuesta, registrarToque, tasasPorDia, textoAviso } from '../src/logic/plan2';
import { defaultState } from '../src/logic/plan';

let fails = 0;
const ok = (c: boolean, m: string) => { if (!c) { fails++; console.log('FALLA', m); } else console.log('OK  ', m); };

const hoy = '2026-12-16'; // miércoles
const s0 = defaultState();
const e = migrar(s0, hoy);
const tasas = tasasPorDia(s0, e, hoy);
ok(tasas.n.reduce((a, b) => a + b, 0) === 84, 'se miran 12 semanas (84 días)');
ok(tasas.bueno[4] > tasas.bueno[0], 'los jueves rinden más que los domingos (' + tasas.bueno[4] + '% contra ' + tasas.bueno[0] + '%)');

const jue = propuesta(s0, e, '2026-12-17', hoy, tasas);
ok(jue.mostrar && !jue.suave && jue.items.length === 5 && /llegar a verde/.test(jue.titulo), 'jueves: propone 5 hábitos para llegar a verde');
const roles = new Map(e.habitos.map((h) => [h.id, h.estado]));
ok(jue.items.filter((x) => roles.get(x.id) === 'foco').length === 2 && jue.items.filter((x) => roles.get(x.id) === 'extra').length === 3, 'jueves: 2 focos y 3 extras');
ok(new Set(jue.items.map((x) => x.id)).size === 5 && jue.items.every((x) => !x.hecho), 'sin repetidos y ninguno hecho en un día futuro');

const dom = propuesta(s0, e, '2026-12-20', hoy, tasas);
ok(dom.suave && dom.items.length === 2 && dom.titulo === 'Propuesta para hoy' && /amarillo/.test(dom.porque), 'domingo: propuesta suave de 2 hábitos que apunta a amarillo');

// Marcar lo propuesto para hoy hasta llegar a verde: la tarjeta desaparece.
const hoyP = propuesta(s0, e, hoy, hoy, tasas);
ok(hoyP.mostrar && hoyP.items.length >= 2, 'hoy sin marcas: la propuesta se muestra');
const its = new Map(boardItems({ ...s0, order: undefined }).map((i) => [i.id, i]));
let s1 = s0;
s1 = setMark(s1, its.get(hoyP.items[0].id)!, hoy, 'ok', new Date(hoy + 'T10:00:00'));
const p1 = propuesta(s1, e, hoy, hoy);
ok(p1.items[0].hecho && p1.mostrar, 'un hábito hecho se marca en la propuesta y la tarjeta sigue');
for (const x of hoyP.items) s1 = setMark(s1, its.get(x.id)!, hoy, 'ok', new Date(hoy + 'T10:00:00'));
ok(!propuesta(s1, e, hoy, hoy).mostrar, 'con el día en verde la tarjeta no aparece');
const txt = textoAviso(hoyP);
ok(txt.title === hoyP.titulo && txt.body.endsWith('.') && txt.body.includes(hoyP.items[0].nombre), 'texto del aviso con los nombres');

// Avisos: se apagan solos tras 3 ignorados seguidos; tocar uno reinicia la cuenta.
const t0 = new Date('2026-12-15T07:00:00');
let a = activarAvisos(s0, true, t0);
ok(a.planAvisos?.activo === true && a.planAvisos.ignorados === 0, 'activar: queda encendido y sin ignorados');
ok(procesarAvisos(a, e, new Date('2026-12-17T08:00:00')).planAvisos?.activo === false, 'tras 3 avisos ignorados seguidos se apagan solos');
ok(procesarAvisos(a, e, new Date('2026-12-16T10:30:00')).planAvisos?.activo === false, 'los 3 avisos seguidos (15 a las 9 y a las 18, 16 a las 9) alcanzan para apagarlos');
a = registrarToque(a, franja('2026-12-15', 9));
const conToque = procesarAvisos(a, e, new Date('2026-12-16T10:30:00'));
ok(conToque.planAvisos?.activo === true && conToque.planAvisos.ignorados === 2, 'un aviso tocado reinicia la cuenta (ignorados ' + conToque.planAvisos?.ignorados + ')');
const sin = procesarAvisos(s0, e, new Date('2026-12-17T08:00:00'));
ok(sin === s0, 'sin avisos activados no cambia nada');
const apagado = activarAvisos(a, false, t0);
ok(procesarAvisos(apagado, e, new Date('2026-12-20T08:00:00')).planAvisos?.ignorados === 0, 'apagados no cuentan ignorados');
const rec = procesarAvisos(activarAvisos(s0, true, new Date('2026-12-16T08:00:00')), e, new Date('2026-12-16T09:30:00'));
ok(rec.planAvisos?.activo === true && rec.planAvisos.ignorados === 0, 'un aviso de hace menos de una hora todavía no cuenta');
console.log(fails ? '\n' + fails + ' fallas' : '\ntodo OK'); process.exit(fails ? 1 : 0);
