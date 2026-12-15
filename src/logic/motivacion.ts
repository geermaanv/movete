/**
 * Motivación (v1.4): dato del día, hitos, "cómo sostener" y métricas del detalle.
 * Puro: sin React ni almacenamiento. Decisiones en ROADMAP.md (sección v1.4).
 */
import { AUTO, factsFor, factsKey, type Hito, type ItemFacts, SOST_ARMAR, SOST_INICIO, SOST_NO, type Sost } from '../data/motivacion';
import { addDaysKey, MONTH, parseDayKey } from './dates';
import { type BoardItem, boardItems, dayBoard, type DayBoard, markOf, okDays } from './board';
import type { AppState, Mark } from './types';

/** Número de día estable (para rotar datos sin azar). */
export function dayNumber(day: string): number {
  const [y, m, d] = day.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 864e5);
}

export function factsOf(state: AppState, item: BoardItem): ItemFacts | undefined {
  return factsFor(factsKey(item.kind, item.kind === 'ejercicio' ? item.refId : item.label));
}

/** Verdes de un día típico: mediana de los últimos 28 días con al menos un verde (sin hoy). */
export function typicalDay(state: AppState, today: string, items = boardItems(state)): number | null {
  const n: number[] = [];
  for (let i = 1; i <= 28; i++) {
    const ok = dayBoard(state, addDaysKey(today, -i), items).ok;
    if (ok > 0) n.push(ok);
  }
  if (n.length < 7) return null;
  n.sort((a, b) => a - b);
  return n[Math.floor((n.length - 1) / 2)];
}

/** Meta del día: un verde más que un día típico ("difícil pero no imposible"). */
export function dayTarget(state: AppState, today: string, board: DayBoard, items = boardItems(state)): number {
  const t = typicalDay(state, today, items);
  const goal = t === null ? Math.ceil(board.counted / 2) + 1 : t + 1;
  return Math.max(1, Math.min(board.counted, goal));
}

/** Color del contador "N de M": el de la tarjeta que destapa. */
export function counterLook(board: DayBoard, target: number): { bg: string; fg: string; text: string } {
  if (board.allGreen) return { bg: '#1d1d1b', fg: '#ffffff', text: `✓ ${board.ok} de ${board.counted}` };
  if (board.ok >= target && board.ok > 0) return { bg: '#2f9e6b', fg: '#ffffff', text: `${board.ok} de ${board.counted}` };
  return { bg: '#e3e1da', fg: '#1d1d1b', text: `${board.ok} de ${board.counted}` };
}

/** Guarda qué destapó el día al llegar a la meta y al quedar todo verde. Devuelve el mismo objeto si no cambia. */
export function reveal(state: AppState, today: string): AppState {
  const items = boardItems(state);
  const board = dayBoard(state, today, items);
  const cur = state.reveals?.[today] ?? {};
  let { dato, dato2 } = cur;
  const greens = items.filter((it, i) => board.marks[i] === 'ok' && !!factsOf(state, it));
  if (!greens.length) return state;
  // Preferir casillas con historial: así la parte "tuya" tiene datos.
  const rich = greens.filter((it) => [...okDays(state, it)].some((d) => d < today));
  const pool = rich.length ? rich : greens;
  const dn = dayNumber(today);
  if (!dato && board.ok >= dayTarget(state, today, board, items)) dato = pool[dn % pool.length].id;
  if (dato && !dato2 && board.allGreen) {
    let rest = pool.filter((it) => it.id !== dato);
    if (!rest.length) rest = greens.filter((it) => it.id !== dato);
    if (rest.length) dato2 = rest[dn % rest.length].id;
  }
  if (dato === cur.dato && dato2 === cur.dato2) return state;
  return { ...state, reveals: { ...(state.reveals ?? {}), [today]: { ...(dato ? { dato } : {}), ...(dato2 ? { dato2 } : {}) } } };
}

function fmtDate(day: string): string {
  const d = parseDayKey(day);
  return `${d.getDate()} de ${MONTH[d.getMonth()]} de ${d.getFullYear()}`;
}

/** Hitos con fuente + uno propio cada 100 días en verde (solo tu dato, sin promesas). */
export function hitosOf(state: AppState, item: BoardItem, total: number, first?: string): Hito[] {
  const out = [...(factsOf(state, item)?.hitos ?? [AUTO])];
  for (let c = 100; c <= total + 150; c += 100) {
    if (!out.some((h) => h.day === c)) out.push({ day: c, teaser: `${c} días en verde`, text: first ? `${c} días en verde desde el ${fmtDate(first)}.` : `${c} días en verde.`, src: 'tus datos' });
  }
  return out.sort((a, b) => a.day - b.day);
}

function totals(state: AppState, item: BoardItem): { total: number; first?: string; days: Set<string> } {
  const days = okDays(state, item);
  const sorted = [...days].sort();
  return { total: days.size, first: sorted[0], days };
}

function last30(days: Set<string>, today: string): number {
  let c = 0;
  for (let i = 0; i < 30; i++) if (days.has(addDaysKey(today, -i))) c++;
  return c;
}

export interface MotivCard {
  kind: 'hito' | 'dato' | 'dato2' | 'no' | 'inicio';
  bg: string;
  fg: string;
  kicker: string;
  mine: string;
  fact: string;
  src: string;
}

/** Tarjetas de Hoy, en orden: hito, dato del día, segundo dato, un día que no, comienzo. */
export function hoyCards(state: AppState, today: string): MotivCard[] {
  const items = boardItems(state);
  const board = dayBoard(state, today, items);
  const cards: MotivCard[] = [];
  const dn = dayNumber(today);

  items.forEach((it, i) => {
    if (board.marks[i] !== 'ok') return;
    const { total, first } = totals(state, it);
    const h = hitosOf(state, it, total, first).find((x) => x.day === total);
    if (h) cards.push({ kind: 'hito', bg: '#c26a12', fg: '#ffffff', kicker: `Hito · ${it.label} · día ${h.day}`, mine: `Llegaste a ${h.day} días en verde.`, fact: h.text, src: `Fuente: ${h.src}` });
  });

  const rv = state.reveals?.[today];
  const mineOf = (it: BoardItem) => `${it.label}: ${last30(okDays(state, it), today)} de los últimos 30 días en verde.`;
  const dato = rv?.dato ? items.find((x) => x.id === rv.dato) : undefined;
  const fd = dato && factsOf(state, dato);
  if (dato && fd) cards.push({ kind: 'dato', bg: '#2f9e6b', fg: '#ffffff', kicker: 'Dato del día', mine: mineOf(dato), fact: fd.fact, src: `Fuente: ${fd.src}` });
  const dato2 = rv?.dato2 ? items.find((x) => x.id === rv.dato2) : undefined;
  const f2 = dato2 && factsOf(state, dato2);
  if (board.allGreen && dato2 && f2) cards.push({ kind: 'dato2', bg: '#1d1d1b', fg: '#ffffff', kicker: 'Todo verde · segundo dato', mine: mineOf(dato2), fact: f2.fact, src: `Fuente: ${f2.src}` });

  // Un día que no: hoy, o ayer si esa casilla todavía no está en verde hoy.
  let noIdx = board.marks.indexOf('no');
  if (noIdx < 0) {
    const y = dayBoard(state, addDaysKey(today, -1), items);
    noIdx = y.marks.findIndex((m, i) => m === 'no' && board.marks[i] !== 'ok');
  }
  if (noIdx >= 0) {
    const it = items[noIdx];
    const f = SOST_NO[(dn + noIdx) % SOST_NO.length];
    const before = [...okDays(state, it)].filter((d) => d < today).length;
    cards.push({ kind: 'no', bg: '#ece9e1', fg: '#1d1d1b', kicker: 'Un día que no', mine: before ? `${it.label}: ${before} días en verde siguen ahí.` : '', fact: f.fact, src: `Fuente: ${f.src}` });
  }

  const d = parseDayKey(today);
  if (d.getDay() === 1 || d.getDate() === 1) cards.push({ kind: 'inicio', bg: '#ffffff', fg: '#1d1d1b', kicker: 'Comienzo', mine: '', fact: SOST_INICIO.fact, src: `Fuente: ${SOST_INICIO.src}` });
  return cards;
}

export interface NextHito {
  itemId: string;
  label: string;
  day: number;
  teaser: string;
  left: number;
}

/** El próximo hito de cada casilla con historial; los n más cercanos. */
export function nextHitos(state: AppState, n = 4): NextHito[] {
  const out: NextHito[] = [];
  for (const it of boardItems(state)) {
    const { total, first } = totals(state, it);
    if (!total) continue;
    const h = hitosOf(state, it, total, first).find((x) => x.day > total);
    if (h) out.push({ itemId: it.id, label: it.label, day: h.day, teaser: h.teaser, left: h.day - total });
  }
  return out.sort((a, b) => a.left - b.left).slice(0, n);
}

export function nextHitoOf(state: AppState, item: BoardItem): NextHito | undefined {
  const { total, first } = totals(state, item);
  const h = hitosOf(state, item, total, first).find((x) => x.day > total);
  return h && { itemId: item.id, label: item.label, day: h.day, teaser: h.teaser, left: h.day - total };
}

export function leftText(n: number): string {
  return n === 1 ? 'en 1 verde más' : `en ${n} verdes más`;
}

/** Dato para sostenerlo (o para un día que no), según la marca. Rota por día y casilla. */
export function tipFor(state: AppState, item: BoardItem, today: string, mark: Mark): { kicker: string } & Sost {
  const idx = boardItems(state).findIndex((x) => x.id === item.id);
  const k = dayNumber(today) + Math.max(0, idx);
  return mark === 'no' ? { kicker: 'Un día que no', ...SOST_NO[k % SOST_NO.length] } : { kicker: 'Para sostenerlo', ...SOST_ARMAR[k % SOST_ARMAR.length] };
}

// ---------- Métricas del detalle ----------

export interface DetailMetrics {
  /** Puntaje de hoy menos el de hace 30 días, en puntos. */
  vsMonth: number;
  /** Últimos 12 meses (el último es el actual). */
  months: { label: string; score: number; days: number }[];
  /** Lunes a domingo, últimos 4 meses (o desde el primer verde). */
  weekdays: { label: string; rate: number }[];
  weekdayText: string;
  /** Tramos más largos en verde (un día salteado no corta ni suma). */
  runs: { from: string; n: number }[];
}

const WD_SHORT = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];
const WD_PLURAL = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados', 'domingos'];
const MON3 = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export function detailMetrics(state: AppState, item: BoardItem, today: string): DetailMetrics {
  const LOOK = 800;
  const m = Math.pow(0.5, 1 / 13);
  const marks: Record<string, Mark> = {};
  const scoreAt: Record<string, number> = {};
  let score = 0;
  for (let i = LOOK; i >= 0; i--) {
    const d = addDaysKey(today, -i);
    const mk = markOf(state, item, d);
    marks[d] = mk;
    if (!(mk === 'skip' || (i === 0 && mk === ''))) score = score * m + (mk === 'ok' ? 1 - m : 0);
    scoreAt[d] = score;
  }
  const vsMonth = Math.round((scoreAt[today] - scoreAt[addDaysKey(today, -30)]) * 100);

  const td = parseDayKey(today);
  const months = Array.from({ length: 12 }, (_, k) => {
    const first = new Date(td.getFullYear(), td.getMonth() - 11 + k, 1);
    let s = 0, n = 0, days = 0;
    for (let d = new Date(first); d.getMonth() === first.getMonth() && d <= td; d.setDate(d.getDate() + 1)) {
      const key = addDaysKey(today, -Math.round((td.getTime() - d.getTime()) / 864e5));
      s += scoreAt[key] ?? 0;
      n++;
      if (marks[key] === 'ok') days++;
    }
    return { label: MON3[first.getMonth()], score: n ? Math.round((s / n) * 100) : 0, days };
  });

  const okList = Object.keys(marks).filter((d) => marks[d] === 'ok').sort();
  const start = okList[0] && okList[0] > addDaysKey(today, -120) ? okList[0] : addDaysKey(today, -119);
  const by = Array.from({ length: 7 }, () => ({ n: 0, ok: 0 }));
  for (let d = start; d <= today; d = addDaysKey(d, 1)) {
    const w = (parseDayKey(d).getDay() + 6) % 7;
    if (d === today && marks[d] === '') continue;
    by[w].n++;
    if (marks[d] === 'ok') by[w].ok++;
  }
  const rate = by.map((x) => (x.n ? x.ok / x.n : 0));
  const best = rate.indexOf(Math.max(...rate));
  const worst = rate.indexOf(Math.min(...rate));
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  const weekdayText = okList.length ? `Últimos 4 meses: los ${WD_PLURAL[best]} lo hacés el ${pct(rate[best])} de las veces; los ${WD_PLURAL[worst]}, el ${pct(rate[worst])}.` : '';

  const runs: { from: string; n: number }[] = [];
  let run = 0, from = '';
  for (let i = LOOK; i >= -1; i--) {
    const d = addDaysKey(today, -i);
    const mk = i < 0 ? '' : marks[d];
    if (mk === 'ok') {
      if (!run) from = d;
      run++;
    } else if (mk !== 'skip' && run) {
      runs.push({ from, n: run });
      run = 0;
    }
  }
  runs.sort((a, b) => b.n - a.n || (a.from < b.from ? 1 : -1));
  return { vsMonth, months, weekdays: WD_SHORT.map((label, i) => ({ label, rate: rate[i] })), weekdayText, runs: runs.slice(0, 4) };
}

export function shortDate(day: string): string {
  const d = parseDayKey(day);
  return `${d.getDate()} ${MON3[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
}
