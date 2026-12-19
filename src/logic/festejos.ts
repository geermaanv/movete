/**
 * Festejos (2.1): al llegar a verde sale un festejo distinto cada día; en celeste el mismo, más grande.
 * Uno raro (lluvia de monedas) en cerca de 1 de cada 10 días. Puro: describe las piezas, la pantalla las anima.
 * Prototipo: docs/prototipos/v2.0-estrellas (tweak "festejo").
 */
import { addDaysKey } from './dates';
import { unitHash } from './experiments';

export const FESTEJOS = [
  'confeti', 'ositos', 'globos', 'donas', 'estrellas', 'pizzas', 'fuegos artificiales',
  'gatitos', 'ola de color', 'ranitas', 'meteoritos', 'flores', 'luciérnagas', 'burbujas',
] as const;
export type Festejo = (typeof FESTEJOS)[number] | 'monedas';
export const EMOJI: Partial<Record<Festejo, string>> = { ositos: '🧸', donas: '🍩', pizzas: '🍕', gatitos: '🐱', ranitas: '🐸', flores: '🌸' };
/** Probabilidad del festejo raro (se decide por la fecha, así es el mismo todo el día). */
export const P_RARO = 0.1;

export const esRaro = (fecha: string): boolean => unitHash(fecha + '|raro') < P_RARO;
const base = (fecha: string): number => Math.floor(unitHash(fecha + '|festejo') * FESTEJOS.length);
const EPOCA = '2026-01-01';
/** Se recorre desde una fecha fija para que el resultado de cada día sea único y consistente con el del día anterior. */
const elegido = (fecha: string): number => {
  if (fecha <= EPOCA) return base(fecha);
  let ant = base(EPOCA);
  for (let d = addDaysKey(EPOCA, 1); d <= fecha; d = addDaysKey(d, 1)) {
    const b = base(d);
    ant = b === ant ? (b + 1) % FESTEJOS.length : b;
  }
  return ant;
};

/** Festejo del día. El común nunca repite el del día anterior. */
export function festejoDelDia(fecha: string): { tipo: Festejo; raro: boolean } {
  if (esRaro(fecha)) return { tipo: 'monedas', raro: true };
  return { tipo: FESTEJOS[elegido(fecha)], raro: false };
}

export interface Pieza {
  k: 'rect' | 'circ' | 'txt' | 'barra' | 'estela' | 'moneda';
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  borde?: string;
  txt?: string;
  fs?: number;
  /** Desplazamiento final en px. */
  dx: number;
  dy: number;
  /** Giro final en grados. */
  rot: number;
  /** Escala inicial (1 = tamaño normal). */
  esc0: number;
  /** Retraso y duración como fracción de DURACION_MS. */
  d: number;
  dur: number;
  /** Opacidad máxima. */
  op: number;
  halo?: boolean;
}

export const DURACION_MS = 7000;
const CONF = ['#e8624a', '#f0c53d', '#2a8bd6', '#ffffff', '#8e44ad'];
const rnd = (i: number, k: number): number => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
const seg = (s: number) => s / (DURACION_MS / 1000);

/** Piezas del festejo para una pantalla de w x h px. `grande` = día celeste. */
export function piezas(tipo: Festejo, grande: boolean, w: number, h: number): Pieza[] {
  const out: Pieza[] = [];
  const base = { esc0: 1, op: 1 };
  const cae = (i: number, extra: Partial<Pieza>, dur = 2.4 + rnd(i, 3) * 1.6, dl = rnd(i, 4) * 1.2): Pieza => ({
    k: 'rect', x: rnd(i, 1) * (w - 20), y: -40, w: 10, h: 14, color: '#fff', dx: 0, dy: h + 60, rot: 300 + rnd(i, 6) * 500,
    d: seg(dl), dur: seg(dur), ...base, ...extra,
  });
  const n = (c: number, g: number) => (grande ? g : c);
  if (tipo === 'confeti') for (let i = 0; i < n(80, 140); i++) out.push(cae(i, { w: 8 + Math.floor(rnd(i, 2) * 4) * 2, h: 12 + Math.floor(rnd(i, 7) * 4) * 3, color: CONF[i % 5], borde: 'rgba(29,29,27,.35)' }, 2.2 + rnd(i, 4) * 1.4, rnd(i, 5) * 0.8));
  else if (tipo === 'globos') for (let i = 0; i < n(24, 40); i++) out.push({ k: 'circ', x: rnd(i, 1) * (w - 50), y: h + 20, w: 46, h: 56, color: CONF[i % 4], borde: 'rgba(29,29,27,.45)', dx: rnd(i, 4) * 60 - 30, dy: -(h + 120), rot: 0, d: seg(rnd(i, 3) * 1.4), dur: seg(3.5 + rnd(i, 2) * 2), ...base });
  else if (tipo === 'estrellas') for (let i = 0; i < n(48, 80); i++) out.push(cae(i, { k: 'txt', txt: '★', fs: 20 + Math.floor(rnd(i, 2) * 4) * 6, color: CONF[i % 3], rot: rnd(i, 5) * 360 }, 2.4 + rnd(i, 3) * 1.4, rnd(i, 4)));
  else if (tipo === 'fuegos artificiales') {
    const cen = grande ? [[.22, .24], [.75, .18], [.5, .38], [.15, .5], [.82, .48], [.48, .14], [.3, .66], [.7, .7]] : [[.25, .25], [.75, .19], [.5, .39], [.18, .53], [.8, .5]];
    cen.forEach((c, k) => { for (let j = 0; j < 26; j++) { const a = (j / 26) * Math.PI * 2, r = j % 2 ? 90 : 140; out.push({ k: 'circ', x: c[0] * w, y: c[1] * h, w: 11, h: 11, color: CONF[(j + k) % 5], borde: 'rgba(29,29,27,.4)', dx: Math.cos(a) * r, dy: Math.sin(a) * r, rot: 0, esc0: 0.4, op: 1, d: seg(k * 0.4), dur: seg(1.4) }); } });
  } else if (tipo === 'ola de color') {
    const bc = ['#2a8bd6', '#f0c53d', '#e8624a', '#ffffff', '#8e44ad', '#f0c53d'];
    for (let i = 0; i < n(4, 6); i++) out.push({ k: 'barra', x: 0, y: h + 10, w, h: 170, color: bc[i], dx: 0, dy: -(h + 200), rot: 0, esc0: 1, op: 0.6, d: seg(i * 0.3), dur: seg(2.4) });
  } else if (tipo === 'meteoritos') for (let i = 0; i < n(40, 64); i++) { const lado = i % 2; out.push({ k: 'estela', x: lado ? rnd(i, 1) * (w - 30) : -40, y: lado ? -30 : rnd(i, 2) * h * 0.6, w: 170, h: 9, color: '#f0a500', dx: 700 + rnd(i, 5) * 300, dy: 0, rot: 48, esc0: 1, op: 1, d: seg(rnd(i, 4) * 1.8), dur: seg(1 + rnd(i, 3) * 0.6) }); }
  else if (tipo === 'luciérnagas') for (let i = 0; i < n(36, 60); i++) out.push({ k: 'circ', x: 10 + rnd(i, 1) * (w - 30), y: h * 0.76 + rnd(i, 2) * h * 0.24, w: 14, h: 14, color: '#ffe14d', borde: '#b8860b', halo: true, dx: rnd(i, 5) * 90 - 45, dy: -(h * 0.9), rot: 0, d: seg(rnd(i, 4) * 1.2), dur: seg(3.5 + rnd(i, 3) * 2), ...base });
  else if (tipo === 'burbujas') for (let i = 0; i < n(30, 50); i++) { const s = 24 + Math.round(rnd(i, 2) * 40); out.push({ k: 'circ', x: rnd(i, 1) * (w - 60), y: h + 20, w: s, h: s, color: 'rgba(255,255,255,.55)', borde: '#1b6fb0', dx: rnd(i, 5) * 60 - 30, dy: -(h + 80), rot: 0, d: seg(rnd(i, 4) * 1.4), dur: seg(3 + rnd(i, 3) * 1.8), ...base }); }
  else if (tipo === 'monedas') for (let i = 0; i < 70; i++) out.push(cae(i, { k: 'moneda', x: rnd(i, 1) * (w - 40), w: 30, h: 30, color: '#f6c945', borde: '#8a6508', txt: '$', rot: 0 }, 2.4 + rnd(i, 3) * 1.6, rnd(i, 4) * 1.4));
  else if (EMOJI[tipo]) for (let i = 0; i < n(50, 80); i++) out.push(cae(i, { k: 'txt', txt: EMOJI[tipo], fs: 30 + Math.floor(rnd(i, 2) * 4) * 6, color: '#000', rot: rnd(i, 5) * 500 - 250 }, 2.6 + rnd(i, 3) * 1.6, rnd(i, 4) * 1.6));
  return out;
}
