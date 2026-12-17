// Prueba de la lógica del día de la 2.0 (src/logic/dia.ts). Uso: npx tsx pruebas/v20_dia.ts
import {
  puntos, nivel, resumenDia, frase, esDiaBueno, cambiarEstado, crearHabito, lugares, registrarRespuesta,
  COLOR_NIVEL, MAX_PUNTOS, type Habito, type HabitoDia,
} from '../src/logic/dia';

let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fails++; };

// 1. Puntaje (definicion-de-hecho §6.1)
ok(puntos(2, 3) === 7, '2 focos y 3 extras = 7');
ok(puntos(4, 6) === 7 && MAX_PUNTOS === 7, '4 focos y 6 extras siguen dando 7');
ok(puntos(0, 3) === 3, '0 focos y 3 extras = 3');
ok(puntos(1, 0) === 2, '1 foco y 0 extras = 2');
ok(puntos(-1, -1) === 0, 'valores negativos no restan');

// 2. Niveles (§6.2)
const esperado = [0, 0, 1, 2, 2, 3, 3, 4];
ok([0, 1, 2, 3, 4, 5, 6, 7].every((p, i) => nivel(p) === esperado[i]), 'cada puntaje de 0 a 7 da su nivel');
ok(COLOR_NIVEL.length === 5, 'hay un color por nivel');
ok(!esDiaBueno(2) && esDiaBueno(3) && esDiaBueno(4), 'día bueno desde el nivel 3 (verde)');

// 3. Foto del día (§6.3): el resumen usa el rol que tenía cada hábito ese día
const ayer: HabitoDia[] = [
  { id: 'a', rol: 'foco', hecho: true }, { id: 'b', rol: 'foco', hecho: true }, { id: 'c', rol: 'extra', hecho: true },
];
const antes = resumenDia(ayer);
ok(antes.puntos === 5 && antes.nivel === 3, 'ayer: 2 focos y 1 extra = 5, buen día');
const hoyCambiado: HabitoDia[] = ayer.map((h) => (h.id === 'a' ? { ...h, rol: 'extra' as const } : h));
ok(resumenDia(hoyCambiado).puntos === 4, 'con otro rol el mismo día daría otro puntaje (por eso se guarda la foto)');
ok(resumenDia(ayer).puntos === antes.puntos, 'el día ya calculado con su foto no cambia');
ok(resumenDia([{ id: 'a', rol: 'foco', hecho: true, salteado: true }]).puntos === 0, 'salteado no suma');

// Frases
ok(frase(0, 0) === 'Hoy' && frase(1, 2) === 'Hoy vamos 2 hábitos' && frase(0, 1) === 'Hoy vamos 1 hábito' && frase(3, 5) === 'Hoy es un buen día' && frase(4, 7) === 'Hoy es un excelente día', 'frases del título');

// 4. Ciclo de vida (§6.4) y topes
const base: Habito[] = [
  ...['f1', 'f2', 'f3', 'f4'].map((id) => ({ id, nombre: id, estado: 'foco' as const })),
  ...['e1', 'e2', 'e3', 'e4', 'e5'].map((id) => ({ id, nombre: id, estado: 'extra' as const })),
  { id: 'old', nombre: 'Kettlebell', estado: 'abandonado', archivadoEl: '2026-03-01' },
];
let l = lugares(base);
ok(l.focosLibres === 0 && l.extrasLibres === 1, '4 focos, 5 extras: un lugar libre de extra');
ok(!cambiarEstado(base, 'e1', 'foco', '2026-12-17').ok, 'con 4 focos no se pasa un extra a foco');
ok(!cambiarEstado(base, 'old', 'foco', '2026-12-17').ok, 'ni se reactiva un archivado en un foco');
const rea = cambiarEstado(base, 'old', 'extra', '2026-12-17');
ok(rea.ok && lugares(rea.habitos).extrasLibres === 0 && rea.habitos.find((h) => h.id === 'old')!.archivadoEl === undefined, 'un archivado vuelve a un lugar libre de extra y pierde la fecha de archivo');
const arch = cambiarEstado(base, 'f1', 'incorporado', '2026-12-17');
ok(arch.ok && arch.habitos.find((h) => h.id === 'f1')!.archivadoEl === '2026-12-17' && lugares(arch.habitos).focosLibres === 1, 'incorporar guarda la fecha y libera el lugar');
ok(arch.ok && arch.habitos.some((h) => h.id === 'f1'), 'el hábito archivado sigue existiendo (historial)');
const foc = arch.ok ? cambiarEstado(arch.habitos, 'e1', 'foco', '2026-12-17') : arch;
ok(foc.ok && lugares(foc.habitos).focosLibres === 0, 'con el lugar liberado, un extra pasa a foco');
ok(!cambiarEstado(base, 'nada', 'foco', '2026-12-17').ok, 'un hábito inexistente no cambia nada');

// Hábito nuevo: solo con lugar libre
ok(!crearHabito(base, 'n1', 'Estirar', 'foco').ok, 'no se crea un foco con 4 focos');
const nuevo = crearHabito(base, 'n1', ' Estirar ', 'extra');
ok(nuevo.ok && lugares(nuevo.habitos).extrasLibres === 0 && nuevo.habitos.find((h) => h.id === 'n1')!.nombre === 'Estirar', 'un hábito nuevo ocupa el lugar libre y se recorta el nombre');
ok(!crearHabito(nuevo.habitos, 'n2', 'Otro', 'extra').ok, 'con los 6 extras ocupados no entra otro');
ok(!crearHabito(base, 'n3', '   ', 'extra').ok, 'sin nombre no se crea');

// 5. Respuestas a "¿lo soltás?" (§6.5)
let r = { total: 0, porHabito: {} as Record<string, number> };
r = registrarRespuesta(r, 'med'); r = registrarRespuesta(r, 'med'); r = registrarRespuesta(r, 'chi');
ok(r.total === 3 && r.porHabito.med === 2 && r.porHabito.chi === 1, 'se cuentan las respuestas, en total y por hábito');

// 6. Repetición con el historial de Loop (§6.6): los puntos del JSON del prototipo dan el mismo nivel y la misma distribución
declare const require: (m: string) => { readFileSync: (p: string, e: string) => string };
declare const __dirname: string;
const readFileSync = require('fs').readFileSync;
const dias = JSON.parse(readFileSync(__dirname + '/../docs/prototipos/v2.0-estrellas/estrellas.json', 'utf8')) as Record<string, [number, number]>;
const ult30 = Object.keys(dias).filter((k) => k >= '2026-11-16' && k <= '2026-12-15').sort();
ok(ult30.length === 30, 'hay 30 días del 16-nov al 15-dic');
ok(ult30.every((k) => nivel(dias[k][0]) === dias[k][1]), 'el nivel calculado coincide con el del análisis en cada día');
const dist = [0, 0, 0, 0, 0]; ult30.forEach((k) => { dist[nivel(dias[k][0])]++; });
ok(JSON.stringify(dist) === JSON.stringify([2, 0, 11, 13, 4]), 'distribución de 30 días: 2, 0, 11, 13 y 4 días (' + dist.join(', ') + ')');
ok(Math.round(100 * (dist[3] + dist[4]) / 30) === 57, 'días buenos (verde o celeste) en 30 días: 57%');
console.log(fails ? '\n' + fails + ' fallas' : '\ntodo OK');
process.exit(fails ? 1 : 0);
