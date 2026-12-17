// Genera docs/prototipos/v2.0-estrellas/plan.json: tasa de cada hábito y % de días buenos por día de la semana
// (historial real de Loop, 21-sep a 14-dic de 2026). Uso: npx tsx pruebas/gen_plan.ts
declare const require: (m: string) => { writeFileSync: (p: string, c: string) => void };
declare const __dirname: string;
import { defaultState } from '../src/logic/plan';
import { migrar, resumenDelDia } from '../src/logic/estado2';
import { boardItems, markOf } from '../src/logic/board';
import { addDaysKey } from '../src/logic/dates';

const IDS: Record<string, string> = { 'ex:sentadilla': 'sentadillas', 'h:loop_56': 'bici', 'h:loop_28': 'pasos', 'ex:malasana': 'malasana', 'h:loop_26': 'lectura', 'h:loop_32': 'sinpan', 'h:loop_43': 'yoga', 'h:loop_50': 'ruido', 'h:loop_57': 'despacio' };
const s = defaultState();
const e = migrar(s, '2026-12-16');
const items = new Map(boardItems({ ...s, order: undefined }).map((i) => [i.id, i]));
const n = [0, 0, 0, 0, 0, 0, 0], buenos = [0, 0, 0, 0, 0, 0, 0];
const hechos: Record<string, number[]> = {};
for (const k of Object.values(IDS)) hechos[k] = [0, 0, 0, 0, 0, 0, 0];
for (let d = '2026-09-21'; d <= '2026-12-14'; d = addDaysKey(d, 1)) {
  const w = new Date(d + 'T12:00:00Z').getUTCDay();
  n[w]++;
  if (resumenDelDia(s, e, d).puntos >= 5) buenos[w]++;
  for (const [id, k] of Object.entries(IDS)) { const it = items.get(id); if (it && markOf(s, it, d) === 'ok') hechos[k][w]++; }
}
const out = {
  bueno: n.map((x, w) => Math.round((100 * buenos[w]) / x)),
  tasa: n.map((x, w) => Object.fromEntries(Object.keys(hechos).map((k) => [k, Math.round((100 * hechos[k][w]) / x)]))),
};
require('fs').writeFileSync(__dirname + '/../docs/prototipos/v2.0-estrellas/plan.json', JSON.stringify(out));
console.log(JSON.stringify(out.bueno), JSON.stringify(out.tasa[4]));
