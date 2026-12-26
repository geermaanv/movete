// Genera los datos del prototipo (docs/prototipos/v2.0-estrellas: estrellas, anio, meses, registro, plan) desde el export real
// de la app (datos/estado-*.json), con la lógica de la app (markOf). Solo los 9 hábitos del prototipo.
// Uso: npx tsx pruebas/gen_prototipo.ts [datos/estado-2026-12-26.json] [último día con datos, por defecto el día anterior al export]
declare const require: (m: string) => { readFileSync: (p: string, e: string) => string; writeFileSync: (p: string, c: string) => void };
declare const __dirname: string;
declare const process: { argv: string[] };
import { boardItems, markOf } from '../src/logic/board';
import { addDaysKey } from '../src/logic/dates';
import type { AppState } from '../src/logic/types';

const fs = require('fs');
const arch = process.argv[2] ?? 'datos/estado-2026-12-26.json';
const state = JSON.parse(fs.readFileSync(__dirname + '/../' + arch, 'utf8')) as AppState;
const fin = process.argv[3] ?? addDaysKey((arch.match(/(\d{4}-\d{2}-\d{2})/) ?? [])[1] ?? '2026-12-26', -1);
const out = (f: string, o: unknown) => fs.writeFileSync(__dirname + '/../docs/prototipos/v2.0-estrellas/' + f, JSON.stringify(o));

const IDS: Record<string, string> = { 'ex:sentadilla': 'sentadillas', 'h:loop_56': 'bici', 'h:loop_28': 'pasos', 'ex:malasana': 'malasana', 'h:loop_26': 'lectura', 'h:loop_32': 'sinpan', 'h:loop_43': 'yoga', 'h:loop_50': 'ruido', 'h:loop_57': 'despacio' };
const FOCOS = ['ex:sentadilla', 'h:loop_56', 'h:loop_28', 'ex:malasana'];
const EXTRAS = ['h:loop_26', 'h:loop_32', 'h:loop_43', 'h:loop_50', 'h:loop_57'];
const items = new Map(boardItems({ ...state, order: undefined }).map((i) => [i.id, i]));
const hecho = (id: string, d: string) => markOf(state, items.get(id)!, d) === 'ok';
const puntos = (d: string) => 2 * Math.min(2, FOCOS.filter((x) => hecho(x, d)).length) + Math.min(3, EXTRAS.filter((x) => hecho(x, d)).length);
const estrellas = (p: number) => (p >= 7 ? 4 : p >= 5 ? 3 : p >= 3 ? 2 : p >= 2 ? 1 : 0);
const dias: string[] = [];
for (let d = '2026-01-01'; d <= fin; d = addDaysKey(d, 1)) dias.push(d);

// estrellas.json
const est: Record<string, [number, number]> = {};
for (const d of dias) { const p = puntos(d); est[d] = [p, estrellas(p)]; }
out('estrellas.json', est);
// anio.json
const anio: Record<string, number> = { dias: dias.length };
for (const [id, k] of Object.entries(IDS)) anio[k] = dias.filter((d) => hecho(id, d)).length;
out('anio.json', anio);
// meses.json
const meses: Record<string, Record<string, number>> = {};
for (const d of dias) {
  const k = d.slice(0, 7);
  meses[k] ??= { dias: 0, ...Object.fromEntries(Object.values(IDS).map((v) => [v, 0])) };
  meses[k].dias++;
  for (const [id, v] of Object.entries(IDS)) if (hecho(id, d)) meses[k][v]++;
}
out('meses.json', meses);
// registro.json: últimos 30 días como texto de 0 y 1
const ini = addDaysKey(fin, -29);
const reg: Record<string, string> = {};
for (const [id, k] of Object.entries(IDS)) reg[k] = Array.from({ length: 30 }, (_, i) => (hecho(id, addDaysKey(ini, i)) ? '1' : '0')).join('');
out('registro.json', reg);
// plan.json: % de días buenos y tasa por hábito según el día de la semana (desde el 21-sep)
const n = [0, 0, 0, 0, 0, 0, 0], buenos = [0, 0, 0, 0, 0, 0, 0];
const hechos: Record<string, number[]> = Object.fromEntries(Object.values(IDS).map((k) => [k, [0, 0, 0, 0, 0, 0, 0]]));
for (let d = '2026-09-21'; d <= fin; d = addDaysKey(d, 1)) {
  const w = new Date(d + 'T12:00:00Z').getUTCDay();
  n[w]++;
  if (puntos(d) >= 5) buenos[w]++;
  for (const [id, k] of Object.entries(IDS)) if (hecho(id, d)) hechos[k][w]++;
}
out('plan.json', { bueno: n.map((x, w) => Math.round((100 * buenos[w]) / x)), tasa: n.map((x, w) => Object.fromEntries(Object.keys(hechos).map((k) => [k, Math.round((100 * hechos[k][w]) / x)]))) });
console.log('hasta', fin, '| días', dias.length, '| ventana registro desde', ini, '| anio', JSON.stringify(anio));
