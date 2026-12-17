// Prueba del calendario y las estadísticas de la 2.0 (src/logic/estadisticas2.ts) contra los números del prototipo.
// Uso: npx tsx pruebas/v20_estadisticas.ts
declare const require: (m: string) => { readFileSync: (p: string, e: string) => string };
declare const __dirname: string;
import { defaultState } from '../src/logic/plan';
import { migrar } from '../src/logic/estado2';
import { celdasMes, estadisticasAnio, estadisticasMes } from '../src/logic/estadisticas2';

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

console.log(fails ? '\n' + fails + ' fallas' : '\ntodo OK'); process.exit(fails ? 1 : 0);
