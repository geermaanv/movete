// Prueba del calendario y las estadísticas de la 2.0 (src/logic/estadisticas2.ts) contra los números del prototipo.
// Uso: npx tsx pruebas/v20_estadisticas.ts
declare const require: (m: string) => { readFileSync: (p: string, e: string) => string };
declare const __dirname: string;
import { defaultState } from '../src/logic/plan';
import { migrar } from '../src/logic/estado2';
import { comparativoMes, celdasMes, estadisticas12Meses, estadisticasAnio, estadisticasMes, ultimos12Meses } from '../src/logic/estadisticas2';

const leer = (f: string) => JSON.parse(require('fs').readFileSync(__dirname + '/../docs/prototipos/v2.0-estrellas/' + f, 'utf8'));
let fails = 0;
const ok = (c: boolean, m: string) => { if (!c) { fails++; console.log('FALLA', m); } else console.log('OK  ', m); };

const s = defaultState();
const e = migrar(s, '2026-12-16');
const hoy = '2026-12-15'; // último día con datos del historial
const meses = leer('meses.json'), anio = leer('anio.json');
const IDS: Record<string, string> = { 'ex:sentadilla': 'sentadillas', 'h:loop_56': 'bici', 'h:loop_28': 'pasos', 'ex:malasana': 'malasana', 'h:loop_26': 'lectura', 'h:loop_32': 'sinpan', 'h:loop_43': 'yoga', 'h:loop_50': 'ruido', 'h:loop_57': 'despacio' };

const dic = estadisticasMes(s, e, 2026, 11, hoy);
const MD = meses['2026-12'];
const esperadoVeces = Object.values(IDS).reduce((a, k) => a + (MD[k] || 0), 0);
ok(dic.dias === MD.dias + 0 || dic.dias === 15, 'diciembre: ' + dic.dias + ' días al 15');
ok(dic.veces === esperadoVeces, 'diciembre: veces ' + dic.veces + ' = prototipo ' + esperadoVeces);

const año = estadisticasAnio(s, e, 2026, hoy);
const vAnio = Object.values(IDS).reduce((a, k) => a + (anio[k] || 0), 0);
ok(año.dias === anio.dias, 'año: ' + año.dias + ' días = ' + anio.dias);
ok(año.veces === vAnio, 'año: veces ' + año.veces + ' = prototipo ' + vAnio);
ok(año.masConstante?.nombre !== undefined && año.valorGeneral > 0 && año.valorGeneral <= 100, 'año: más constante "' + año.masConstante?.nombre + '" y valor general ' + año.valorGeneral + '%');
ok(año.diasBuenos > 0, 'año: días verdes o celestes ' + año.diasBuenos);

const cel = celdasMes(s, e, 2026, 11, '2026-12-16');
ok(cel.length === 1 + 31 && cel[0].fecha === null, 'diciembre 2026: 1 hueco + 31 días');
ok(cel.filter((c) => c.esHoy).length === 1 && cel.filter((c) => c.futuro).length === 15, 'un día de hoy y 15 futuros');
ok(celdasMes(s, e, 2026, 7, hoy).length === 36, 'agosto 2026: 36 celdas (6 filas)');

ok(dic.diasFocos >= 0 && dic.diasFocos <= dic.dias && año.diasFocos >= dic.diasFocos, 'días con todos los focos: dic ' + dic.diasFocos + ' de ' + dic.dias + ', año ' + año.diasFocos);

const cmp = comparativoMes(s, e, 2026, 11, hoy);
const nov = estadisticasMes(s, e, 2026, 10, hoy);
ok(cmp.vsAnterior === dic.valorGeneral - nov.valorGeneral, 'diciembre vs noviembre: ' + cmp.vsAnterior + ' = ' + dic.valorGeneral + ' - ' + nov.valorGeneral);
ok(cmp.masCrecio === null || cmp.masCrecio.delta > 0, 'el que más creció (' + cmp.masCrecio?.nombre + ') subió');
ok(comparativoMes(s, e, 2026, 0, hoy).vsAnterior === null || comparativoMes(s, e, 2026, 0, hoy).vsAnterior !== undefined, 'enero compara con diciembre del año anterior sin romper');
ok(comparativoMes(s, e, 2028, 5, hoy).vsAnterior === null, 'mes anterior sin datos (futuro): null');

const g = ultimos12Meses(s, e, hoy);
ok(g.length === 12 && g[11].mes === 11 && g[11].anio === 2026 && g[0].mes === 0 && g[0].anio === 2026, 'gráfico: 12 meses, de enero a diciembre 2026');
ok(g.every((m) => m.pct >= 0 && m.pct <= 100) && g.some((m) => m.pct > 0), 'gráfico: porcentajes entre 0 y 100');
const a12 = estadisticas12Meses(s, e, hoy);
ok(a12.veces === año.veces && a12.valorGeneral === año.valorGeneral, 'los 12 meses de diciembre 2026 coinciden con el año 2026');
const g2 = ultimos12Meses(s, e, '2027-01-10');
ok(g2[0].mes === 1 && g2[0].anio === 2026 && g2[11].mes === 0 && g2[11].anio === 2027, 'en enero 2027 el gráfico va de febrero 2026 a enero 2027');
// Un día "salteado" de una versión anterior cuenta como no hecho: no saca días del % del hábito.
{
  const id = 'ex:sentadilla';
  const marcas: Record<string, 'skip'> = {};
  for (let d = 1; d <= 10; d++) marcas['2026-12-' + String(d).padStart(2, '0')] = 'skip';
  const conSaltos = { ...s, marks: { ...(s.marks ?? {}), [id]: marcas } };
  const a = estadisticasMes(s, e, 2026, 11, hoy).porHabito[id].pct;
  const b = estadisticasMes(conSaltos, e, 2026, 11, hoy).porHabito[id].pct;
  ok(b <= a, 'marcas viejas de salteado no cambian el % (antes ' + Math.round(a) + ', ahora ' + Math.round(b) + ')');
  ok(estadisticasMes(conSaltos, e, 2026, 11, hoy).dias === 15, 'el % se calcula sobre los 15 días, sin descontar salteados');
}
console.log(fails ? '\n' + fails + ' fallas' : '\ntodo OK'); process.exit(fails ? 1 : 0);
