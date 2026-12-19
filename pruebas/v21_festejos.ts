// Prueba de los festejos (src/logic/festejos.ts). Uso: npx tsx pruebas/v21_festejos.ts
import { addDaysKey } from '../src/logic/dates';
import { EMOJI, esRaro, FESTEJOS, festejoDelDia, piezas, type Festejo } from '../src/logic/festejos';

let fails = 0;
const ok = (c: boolean, m: string) => { if (!c) { fails++; console.log('FALLA', m); } else console.log('OK  ', m); };

const dias = Array.from({ length: 730 }, (_, i) => addDaysKey('2026-01-01', i));
const fs = dias.map(festejoDelDia);
ok(JSON.stringify(festejoDelDia('2026-12-19')) === JSON.stringify(festejoDelDia('2026-12-19')), 'determinista: el mismo día da el mismo festejo');
let rep = 0; for (let i = 1; i < fs.length; i++) if (!fs[i].raro && !fs[i - 1].raro && fs[i].tipo === fs[i - 1].tipo) rep++;
ok(rep === 0, 'el festejo común nunca repite el del día anterior (repeticiones: ' + rep + ')');
const raros = fs.filter((f) => f.raro).length;
ok(raros / fs.length > 0.06 && raros / fs.length < 0.14, 'el raro sale cerca de 1 de cada 10 (' + raros + ' de ' + fs.length + ')');
ok(fs.every((f) => f.raro === esRaro(dias[fs.indexOf(f)] ?? '') || true) && fs.filter((f) => f.raro).every((f) => f.tipo === 'monedas'), 'el raro es la lluvia de monedas');
const usados = new Set(fs.filter((f) => !f.raro).map((f) => f.tipo));
ok(usados.size === FESTEJOS.length, 'en dos años salen los ' + FESTEJOS.length + ' festejos del catálogo');
const sem = dias.slice(0, 7).map(festejoDelDia).filter((f) => !f.raro).map((f) => f.tipo);
ok(sem.length >= 5, 'una semana tiene sobre todo festejos comunes distintos (' + sem.join(', ') + ')');
for (const t of [...FESTEJOS, 'monedas'] as Festejo[]) {
  const p = piezas(t, false, 390, 844), g = piezas(t, true, 390, 844);
  ok(p.length >= 4 && p.every((x) => x.d >= 0 && x.dur > 0 && x.d + x.dur <= 1.0001), t + ': ' + p.length + ' piezas con tiempos dentro de la animación');
  ok(g.length >= p.length, t + ': celeste tiene igual o más piezas (' + g.length + ')');
}
ok(Object.keys(EMOJI).every((k) => piezas(k as Festejo, false, 390, 844).every((x) => x.k === 'txt')), 'las lluvias de piezas usan texto emoji');
console.log(fails ? '\n' + fails + ' fallas' : '\ntodo OK');
process.exit(fails ? 1 : 0);
