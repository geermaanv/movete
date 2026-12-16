/**
 * Editor de texto de hábitos y ejercicios (v1.5). Una línea por casilla, en el orden del tablero:
 *
 *   Sentadillas: rep, 21, +1, semana, mín 5, físico   [ex:sentadilla]
 *   > cómo se hace (opcional, en la línea de abajo)
 *   Sin pan: sí/no, alimentación                       [h:abc]
 *   # Tai chi: sí/no                                   [h:xyz]   ← archivado
 *
 * Cada dato se reconoce por cómo está escrito: unidad (primera palabra), cantidad (número),
 * incremento (+N), frecuencia (semana), mínimo (mín N), grupo (última palabra).
 * Lo de los corchetes lo pone la app: permite renombrar sin perder el historial.
 * Puro: sin React ni almacenamiento.
 */
import { EXERCISES, EXERCISE_BY_ID } from '../data/exercises';
import { exItemId, habitItemId } from './board';
import { minimumOf, newId, setExerciseEnabled } from './plan';
import type { AppState, Habit } from './types';

/** Lo máximo que puede ser el incremento semanal escrito, en múltiplos del incremento de catálogo. */
const MAX_INC_FACTOR = 2;

export interface ParsedLine {
  line: number;
  archived: boolean;
  title: string;
  id?: string;
  unit?: string; // undefined = sí/no
  target?: number;
  inc?: number;
  min?: number;
  group?: string;
  how?: string;
}

export interface LineError {
  line: number;
  msg: string;
}

const YESNO = /^s[ií]\s*\/\s*no$/i;
const NUM = /^\d+(?:[.,]\d+)?$/;
const INC = /^\+\s*(\d+(?:[.,]\d+)?)$/;
const MIN = /^m[ií]n(?:imo)?\.?\s*(\d+(?:[.,]\d+)?)$/i;
const FREQ = /^(semana|semanal|por semana)$/i;
const OTHER_FREQ = /^(d[ií]a|diario|mes|mensual)$/i;

const num = (s: string) => Number(s.replace(',', '.'));

/** Unidad del catálogo escrita como en el editor. */
function exUnit(unit: 'reps' | 'seg'): string {
  return unit === 'seg' ? 'seg' : 'rep';
}

function sameUnit(written: string, unit: 'reps' | 'seg'): boolean {
  const w = written.toLowerCase();
  return unit === 'seg' ? ['seg', 's', 'segundos', 'segs'].includes(w) : ['rep', 'reps', 'repeticiones'].includes(w);
}

function fmt(n: number): string {
  return String(n).replace('.', ',');
}

function lineOf(p: Omit<ParsedLine, 'line'>): string {
  const parts: string[] = [p.unit ?? 'sí/no'];
  if (p.unit && p.target !== undefined) parts.push(fmt(p.target));
  if (p.inc) parts.push(`+${fmt(p.inc)}`, 'semana');
  if (p.min !== undefined) parts.push(`mín ${fmt(p.min)}`);
  if (p.group) parts.push(p.group);
  return `${p.archived ? '# ' : ''}${p.title}: ${parts.join(', ')}   [${p.id}]${p.how ? `\n> ${p.how}` : ''}`;
}

/** Estado → texto. Primero las casillas en el orden del tablero; después lo archivado y los ejercicios sin activar. */
export function toText(state: AppState, order: string[]): string {
  const lines: string[] = [];
  const done = new Set<string>();
  const exLine = (id: string, archived: boolean) => {
    const e = EXERCISE_BY_ID[id];
    const st = state.exercises[id];
    lines.push(
      lineOf({
        archived,
        title: st?.label || e.short,
        id: exItemId(id),
        unit: exUnit(e.unit),
        target: st?.dailyTarget ?? e.initialDailyTarget,
        inc: st?.inc ?? e.weeklyIncrement,
        min: minimumOf(state, id),
        group: st?.group ?? 'físico',
        how: st?.how,
      }),
    );
    done.add(exItemId(id));
  };
  const hLine = (h: Habit) => {
    lines.push(lineOf({ archived: h.archived, title: h.name, id: habitItemId(h.id), unit: h.unit, target: h.target, inc: h.inc, min: h.min, group: h.group, how: h.how }));
    done.add(habitItemId(h.id));
  };
  for (const id of order) {
    if (id.startsWith('ex:')) exLine(id.slice(3), false);
    else {
      const h = state.habits.find((x) => habitItemId(x.id) === id);
      if (h) hLine(h);
    }
  }
  for (const h of state.habits) if (!done.has(habitItemId(h.id))) hLine({ ...h, archived: true });
  for (const e of EXERCISES) if (!done.has(exItemId(e.id))) exLine(e.id, true);
  return lines.join('\n') + '\n';
}

/** Texto → líneas, con errores por número de línea (contando desde 1). */
export function parseText(text: string): { lines: ParsedLine[]; errors: LineError[] } {
  const lines: ParsedLine[] = [];
  const errors: LineError[] = [];
  const raw = text.replace(/\r/g, '').split('\n');
  raw.forEach((rawLine, i) => {
    const n = i + 1;
    const l = rawLine.trim();
    if (!l) return;
    if (l.startsWith('>')) {
      const prev = lines[lines.length - 1];
      if (!prev) errors.push({ line: n, msg: 'Una línea con ">" va debajo de un hábito.' });
      else prev.how = [prev.how, l.slice(1).trim()].filter(Boolean).join(' ');
      return;
    }
    let body = l;
    const archived = body.startsWith('#');
    if (archived) body = body.replace(/^#+\s*/, '');
    let id: string | undefined;
    const m = body.match(/\[([^\]]+)\]\s*$/);
    if (m) {
      id = m[1].trim();
      body = body.slice(0, m.index).trim();
    }
    const colon = body.indexOf(':');
    const title = (colon >= 0 ? body.slice(0, colon) : body).trim();
    const rest = colon >= 0 ? body.slice(colon + 1) : '';
    if (!title) {
      errors.push({ line: n, msg: 'Falta el nombre antes de los dos puntos.' });
      return;
    }
    const p: ParsedLine = { line: n, archived, title, id };
    const words: string[] = [];
    let yesno = false;
    for (const tok of rest.split(',').map((x) => x.trim()).filter(Boolean)) {
      let mm: RegExpMatchArray | null;
      if (YESNO.test(tok)) yesno = true;
      else if (NUM.test(tok)) {
        if (p.target !== undefined) errors.push({ line: n, msg: `Hay dos cantidades (${fmt(p.target)} y ${tok}).` });
        p.target = num(tok);
      } else if ((mm = tok.match(INC))) p.inc = num(mm[1]);
      else if ((mm = tok.match(MIN))) p.min = num(mm[1]);
      else if (FREQ.test(tok)) {
        /* semana: la única frecuencia */
      } else if (OTHER_FREQ.test(tok)) errors.push({ line: n, msg: `El incremento es por semana ("${tok}" no se usa).` });
      else if (/^[\p{L}][\p{L}\p{N} ._-]*$/u.test(tok)) words.push(tok);
      else errors.push({ line: n, msg: `No entiendo "${tok}".` });
    }
    // Unidad = primera palabra (si no es sí/no); grupo = la última.
    if (yesno) {
      if (words.length > 1) errors.push({ line: n, msg: `Sobra "${words[0]}": un sí/no lleva solo el grupo.` });
      p.group = words[words.length - 1];
    } else {
      if (words.length > 2) errors.push({ line: n, msg: `Sobran palabras: ${words.slice(1, -1).join(', ')}.` });
      if (words.length >= 1 && p.target !== undefined) {
        p.unit = words[0];
        if (words.length === 2) p.group = words[1];
      } else if (words.length >= 1) {
        // Sin cantidad: es sí/no y la palabra es el grupo.
        if (words.length > 1) errors.push({ line: n, msg: 'Falta la cantidad (o escribí "sí/no").' });
        p.group = words[words.length - 1];
      }
    }
    if (!p.unit && (p.target !== undefined || p.inc !== undefined || p.min !== undefined)) {
      if (yesno) errors.push({ line: n, msg: 'Un sí/no no lleva cantidad, incremento ni mínimo.' });
      else if (p.target !== undefined && words.length === 0) errors.push({ line: n, msg: 'Falta la unidad antes de la cantidad (rep, seg, min, pasos…).' });
    }
    if (p.unit && (!p.target || p.target <= 0)) errors.push({ line: n, msg: 'La cantidad tiene que ser mayor que 0.' });
    if (p.min !== undefined && p.target !== undefined && p.min > p.target) errors.push({ line: n, msg: 'El mínimo no puede ser mayor que la cantidad.' });
    if (p.inc !== undefined && !p.unit) errors.push({ line: n, msg: 'El incremento es solo para hábitos con cantidad.' });
    lines.push(p);
  });
  return { lines, errors };
}

/** Aplica el texto al estado. Si hay errores, no cambia nada. Borrar una línea = archivar (nunca se pierde historia). */
export function applyText(state: AppState, text: string, today: string, now: Date): { state: AppState; errors: LineError[] } {
  const { lines, errors } = parseText(text);
  const seen = new Set<string>();
  for (const p of lines) {
    if (!p.id) continue;
    if (seen.has(p.id)) errors.push({ line: p.line, msg: `[${p.id}] está dos veces.` });
    seen.add(p.id);
    if (p.id.startsWith('ex:')) {
      const e = EXERCISE_BY_ID[p.id.slice(3)];
      if (!e) {
        errors.push({ line: p.line, msg: `No existe el ejercicio [${p.id}].` });
        continue;
      }
      if (!p.unit || !sameUnit(p.unit, e.unit)) errors.push({ line: p.line, msg: `${e.short} se cuenta en ${exUnit(e.unit)}: "${e.short}: ${exUnit(e.unit)}, ${state.exercises[e.id]?.dailyTarget ?? e.initialDailyTarget}…".` });
      const maxInc = e.weeklyIncrement * MAX_INC_FACTOR;
      if (p.inc !== undefined && p.inc > maxInc) errors.push({ line: p.line, msg: `Por seguridad, ${e.short} sube como mucho +${maxInc} por semana.` });
      const cur = state.exercises[e.id]?.dailyTarget ?? e.initialDailyTarget;
      // El objetivo de un ejercicio del catálogo solo se baja o se mantiene a mano; sube por la progresión semanal
      // (si no, guardando varias veces se podría subir sin límite).
      if (p.target !== undefined && p.target > cur) errors.push({ line: p.line, msg: `${e.short} sube solo, de a poco, si pudiste hablar y la técnica fue limpia. A mano se puede bajar (ahora está en ${cur}).` });
    } else if (p.id.startsWith('h:')) {
      if (!state.habits.some((h) => habitItemId(h.id) === p.id)) errors.push({ line: p.line, msg: `No existe [${p.id}]. Para uno nuevo, escribilo sin corchetes.` });
    } else errors.push({ line: p.line, msg: `No reconozco [${p.id}].` });
  }
  if (errors.length) return { state, errors: errors.sort((a, b) => a.line - b.line) };

  let next: AppState = state;
  const order: string[] = [];
  const byId = new Map(lines.filter((p) => p.id).map((p) => [p.id!, p]));

  // Ejercicios: valores del texto; sin línea o con # = desactivado (el historial queda).
  for (const e of EXERCISES) {
    const p = byId.get(exItemId(e.id));
    const enabled = !!p && !p.archived;
    if (next.exercises[e.id]?.enabled !== enabled) next = setExerciseEnabled(next, e.id, enabled, now);
    if (!p) continue;
    const cur = next.exercises[e.id];
    next = {
      ...next,
      exercises: {
        ...next.exercises,
        [e.id]: {
          ...cur,
          dailyTarget: p.target ?? cur.dailyTarget,
          label: p.title === e.short ? undefined : p.title,
          inc: p.inc === undefined ? 0 : p.inc === e.weeklyIncrement ? undefined : p.inc,
          min: p.min ?? 0,
          group: p.group,
          how: p.how,
        },
      },
    };
  }

  // Hábitos: los que están, actualizados; los nuevos, creados; los que faltan, archivados.
  const habits: Habit[] = next.habits.map((h) => {
    const p = byId.get(habitItemId(h.id));
    if (!p) return h.archived ? h : { ...h, archived: true };
    return { ...h, name: p.title, archived: p.archived, unit: p.unit, target: p.target, inc: p.inc, min: p.min, group: p.group, how: p.how };
  });
  for (const p of lines) {
    if (p.id) continue;
    const h: Habit = { id: newId(), name: p.title, kind: 'hacer', archived: p.archived, createdAt: today, days: [], unit: p.unit, target: p.target, inc: p.inc, min: p.min, group: p.group, how: p.how };
    habits.push(h);
    p.id = habitItemId(h.id);
  }
  for (const p of lines) if (!p.archived && p.id) order.push(p.id);
  next = { ...next, habits, order };
  return { state: next, errors: [] };
}
