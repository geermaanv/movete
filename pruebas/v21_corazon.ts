// Prueba del corazón verde del día y de su aviso (src/logic/corazon.ts). Uso: npx tsx pruebas/v21_corazon.ts
import { boardItems, setMark } from '../src/logic/board';
import { migrar } from '../src/logic/estado2';
import { activarAviso, avisoActivo, corazonDelDia, MAX_IGNORADOS, procesarAviso, registrarToque, textoAviso, textoTarjeta } from '../src/logic/corazon';
import { addDaysKey } from '../src/logic/dates';
import { defaultState } from '../src/logic/plan';

let fails = 0;
const ok = (c: boolean, m: string) => { if (!c) { fails++; console.log('FALLA', m); } else console.log('OK  ', m); };

const hoy = '2026-12-16';
const s0 = defaultState();
const e = migrar(s0, hoy);
const its = new Map(boardItems({ ...s0, order: undefined }).map((i) => [i.id, i]));

// Hay corazón la mayoría de los días y cumple el criterio.
const dias = Array.from({ length: 14 }, (_, i) => addDaysKey(hoy, i));
const cs = dias.map((d) => corazonDelDia(s0, e, d));
ok(cs.filter(Boolean).length >= 8, 'hay corazón la mayoría de los días (' + cs.filter(Boolean).length + ' de 14)');
ok(cs.every((c) => !c || (c.tasa >= 40 && c.desde >= 3)), 'siempre: tasa >= 40% y hace 3 días o más');
ok(new Set(cs.filter(Boolean).map((c) => c!.id)).size > 1, 'cambia de hábito entre días');
ok(JSON.stringify(corazonDelDia(s0, e, hoy)) === JSON.stringify(corazonDelDia(s0, e, hoy)), 'determinista: el mismo día da el mismo hábito');

// Marcar hoy no cambia el corazón de hoy (solo mira días anteriores).
const c = corazonDelDia(s0, e, hoy);
if (c) {
  const s1 = setMark(s0, its.get(c.id)!, hoy, 'ok', new Date(hoy + 'T10:00:00'));
  ok(corazonDelDia(s1, e, hoy)?.id === c.id, 'hacer el hábito no mueve el corazón a otro');
}

// Un hábito hecho ayer no puede tener corazón hoy (desde < 3).
let s2 = s0;
for (const id of its.keys()) s2 = setMark(s2, its.get(id)!, addDaysKey(hoy, -1), 'ok', new Date(hoy + 'T10:00:00'));
ok(corazonDelDia(s2, e, hoy) === null, 'si todo se hizo ayer, no hay corazón hoy');

// Textos
if (c) {
  ok(/^hace \d+ días/.test(textoTarjeta(c, false)) && !textoTarjeta(c, false).includes('%'), 'tarjeta chica: solo "hace N días"');
  ok(/%/.test(textoTarjeta(c, true)), 'tarjeta grande: suma el % del día de la semana');
  const t = textoAviso(c);
  ok(t.title === '♥ ' + c.nombre && /^Hace \d+ días\. Tus \p{L}+s: \d+%\.$/u.test(t.body), 'aviso: dato sin verbos de obligación (' + t.body + ')');
  ok(!/falta|pendiente|olvid/i.test(t.title + t.body), 'aviso: sin "te falta" ni "pendiente"');
}

// Aviso: activo por defecto, se apaga tras 7 días ignorados seguidos.
ok(avisoActivo(s0), 'el aviso está activo por defecto');
const dc = (d: string) => !!corazonDelDia(s0, e, d);
const ini = '2026-12-17';
const a0 = activarAviso(s0, true, ini); // procesado = día 16
const dd = Array.from({ length: 12 }, (_, i) => addDaysKey(ini, i)).filter(dc);
ok(dd.length >= 8, 'hay suficientes días con corazón para probar (' + dd.length + ')');
// 6 días con corazón ignorados: sigue activo; el 7º lo apaga.
const sexto = dd[5], septimo = dd[6];
const p6 = procesarAviso(a0, e, addDaysKey(sexto, 1));
ok(p6.planAvisos?.activo === true && p6.planAvisos.ignorados === 6, '6 días ignorados: sigue activo (ignorados ' + p6.planAvisos?.ignorados + ')');
const p7 = procesarAviso(a0, e, addDaysKey(septimo, 1));
ok(p7.planAvisos?.activo === false, MAX_IGNORADOS + ' días ignorados seguidos: se apaga solo');
// Un toque reinicia la cuenta.
const conToque = registrarToque(a0, dd[2], ini);
const pt = procesarAviso(conToque, e, addDaysKey(septimo, 1));
ok(pt.planAvisos?.activo === true && pt.planAvisos.ignorados === 4, 'un toque al aviso reinicia la cuenta (ignorados ' + pt.planAvisos?.ignorados + ')');
// Marcar un hábito ese día también reinicia.
const conMarca = setMark(a0, its.get('ex:sentadilla')!, dd[2], 'ok', new Date(dd[2] + 'T10:00:00'));
const pm = procesarAviso(conMarca, e, addDaysKey(septimo, 1));
ok(pm.planAvisos?.activo === true && pm.planAvisos.ignorados === 4, 'marcar un hábito ese día reinicia la cuenta (ignorados ' + pm.planAvisos?.ignorados + ')');
// Apagado a mano: no cuenta. Hoy todavía no cuenta.
const off = activarAviso(s0, false, ini);
ok(procesarAviso(off, e, '2026-12-30').planAvisos?.ignorados === 0, 'apagado: no cuenta ignorados');
ok(procesarAviso(a0, e, ini).planAvisos?.ignorados === 0, 'el día de hoy todavía no cuenta');
// Estado viejo (procesado numérico del plan anterior) no rompe.
const viejo = { ...s0, planAvisos: { activo: true, ignorados: 2, tocados: ['2026-12-15T09'], procesado: 1765000000000 } } as unknown as typeof s0;
ok(procesarAviso(viejo, e, hoy).planAvisos?.activo === true, 'estado del plan anterior: se lee sin romper');

console.log(fails ? '\n' + fails + ' fallas' : '\ntodo OK');
process.exit(fails ? 1 : 0);
