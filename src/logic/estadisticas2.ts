/**
 * Calendario y estadísticas de la 2.0 (paso 4 del pedido). Puro.
 * Los números salen de las marcas reales del tablero, igual que el prototipo (docs/prototipos/v2.0-estrellas).
 * Salteado no cuenta en el % de ese hábito (criterio de Loop).
 */
import { boardItems, markOf } from './board';
import { addDaysKey } from './dates';
import { esDiaBueno, type Nivel } from './dia';
import { type Estado2, habitosDelDia, resumenDelDia } from './estado2';
import type { AppState } from './types';

export interface Estadisticas {
  /** Días del período con datos (desde el inicio del período hasta hoy). */
  dias: number;
  veces: number;
  /** Días del período con todos los focos del día hechos (los salteados no se exigen). */
  diasFocos: number;
  /** Promedio del % de cada hábito. */
  valorGeneral: number;
  diasBuenos: number;
  masConstante: { id: string; nombre: string; pct: number } | null;
  /** % de cada hábito activo en el período (sin redondear). */
  porHabito: Record<string, { nombre: string; pct: number }>;
}

export interface CeldaMes {
  fecha: string | null;
  nivel: Nivel | null;
  esHoy: boolean;
  futuro: boolean;
}

const pad = (n: number) => (n < 10 ? '0' : '') + n;

/** Hábitos que entran a las estadísticas: los que hoy son foco o extra. */
function activos(e: Estado2) {
  return e.habitos.filter((h) => h.estado === 'foco' || h.estado === 'extra');
}

export function estadisticas(state: AppState, e: Estado2, desde: string, hasta: string): Estadisticas {
  const habs = activos(e);
  const items = new Map(boardItems({ ...state, order: undefined }).map((i) => [i.id, i]));
  const veces: Record<string, number> = {};
  const saltos: Record<string, number> = {};
  let dias = 0;
  let buenos = 0;
  let diasFocos = 0;
  for (let d = desde; d <= hasta; d = addDaysKey(d, 1)) {
    dias++;
    if (esDiaBueno(resumenDelDia(state, e, d).nivel)) buenos++;
    const focos = habitosDelDia(state, e, d).filter((h) => h.rol === 'foco' && !h.salteado);
    if (focos.length > 0 && focos.every((h) => h.hecho)) diasFocos++;
    for (const h of habs) {
      const it = items.get(h.id);
      if (!it) continue;
      const m = markOf(state, it, d);
      if (m === 'ok') veces[h.id] = (veces[h.id] ?? 0) + 1;
      else if (m === 'skip') saltos[h.id] = (saltos[h.id] ?? 0) + 1;
    }
  }
  const pct = (id: string) => {
    const base = dias - (saltos[id] ?? 0);
    return base > 0 ? (100 * (veces[id] ?? 0)) / base : 0;
  };
  const total = habs.reduce((a, h) => a + (veces[h.id] ?? 0), 0);
  const general = habs.length ? habs.reduce((a, h) => a + pct(h.id), 0) / habs.length : 0;
  const porHabito: Estadisticas['porHabito'] = {};
  for (const h of habs) porHabito[h.id] = { nombre: h.nombre, pct: pct(h.id) };
  let mejor: Estadisticas['masConstante'] = null;
  for (const h of habs) if (!mejor || pct(h.id) > mejor.pct) mejor = { id: h.id, nombre: h.nombre, pct: pct(h.id) };
  if (mejor) mejor = { ...mejor, pct: Math.round(mejor.pct) };
  return { dias, veces: total, diasFocos, valorGeneral: Math.round(general), diasBuenos: buenos, masConstante: mejor, porHabito };
}

/** Estadísticas de un mes (anio, mes 0 a 11): del día 1 hasta hoy si es el mes actual. */
export function estadisticasMes(state: AppState, e: Estado2, anio: number, mes: number, hoy: string): Estadisticas {
  const ini = `${anio}-${pad(mes + 1)}-01`;
  const fin = `${anio}-${pad(mes + 1)}-${pad(new Date(Date.UTC(anio, mes + 1, 0)).getUTCDate())}`;
  return estadisticas(state, e, ini, fin < hoy ? fin : hoy);
}

/** Estadísticas del año: del 1 de enero hasta hoy. */
export function estadisticasAnio(state: AppState, e: Estado2, anio: number, hoy: string): Estadisticas {
  return estadisticas(state, e, `${anio}-01-01`, hoy);
}

export interface MesGrafico {
  anio: number;
  mes: number;
  /** Valor general del mes (promedio del % de los hábitos); 0 si el mes no tiene días con datos. */
  pct: number;
}

/** Los últimos 12 meses (el actual incluido) con su valor general, del más viejo al actual. */
export function ultimos12Meses(state: AppState, e: Estado2, hoy: string): MesGrafico[] {
  const base = +hoy.slice(0, 4) * 12 + (+hoy.slice(5, 7) - 1);
  return Array.from({ length: 12 }, (_, i) => {
    const n = base - 11 + i;
    const anio = Math.floor(n / 12);
    const mes = n % 12;
    return { anio, mes, pct: estadisticasMes(state, e, anio, mes, hoy).valorGeneral };
  });
}

/** Estadísticas de los últimos 12 meses: desde el día 1 del mes de hace 11 meses hasta hoy. */
export function estadisticas12Meses(state: AppState, e: Estado2, hoy: string): Estadisticas {
  const base = +hoy.slice(0, 4) * 12 + (+hoy.slice(5, 7) - 1) - 11;
  return estadisticas(state, e, `${Math.floor(base / 12)}-${pad((base % 12) + 1)}-01`, hoy);
}

/** Celdas del calendario de un mes: huecos al inicio (semana de lunes a domingo) y un día por celda. */
export function celdasMes(state: AppState, e: Estado2, anio: number, mes: number, hoy: string): CeldaMes[] {
  const primero = new Date(Date.UTC(anio, mes, 1));
  const n = new Date(Date.UTC(anio, mes + 1, 0)).getUTCDate();
  const huecos = (primero.getUTCDay() + 6) % 7;
  const celdas: CeldaMes[] = Array.from({ length: huecos }, () => ({ fecha: null, nivel: null, esHoy: false, futuro: false }));
  for (let d = 1; d <= n; d++) {
    const fecha = `${anio}-${pad(mes + 1)}-${pad(d)}`;
    const futuro = fecha > hoy;
    celdas.push({ fecha, nivel: futuro ? null : resumenDelDia(state, e, fecha).nivel, esHoy: fecha === hoy, futuro });
  }
  return celdas;
}

export interface ComparativoMes {
  /** Diferencia del valor general contra el mes anterior, en %; null si el mes anterior no tiene datos. */
  vsAnterior: number | null;
  /** El hábito que más subió su % contra el mes anterior (solo si subió). */
  masCrecio: { nombre: string; delta: number } | null;
}

/** Compara un mes con el anterior completo. */
export function comparativoMes(state: AppState, e: Estado2, anio: number, mes: number, hoy: string): ComparativoMes {
  const act = estadisticasMes(state, e, anio, mes, hoy);
  const pa = mes === 0 ? anio - 1 : anio;
  const pm = mes === 0 ? 11 : mes - 1;
  const ant = estadisticasMes(state, e, pa, pm, hoy);
  const sinAnterior = ant.dias === 0 || ant.valorGeneral === 0 || `${pa}-${pad(pm + 1)}-01` > hoy;
  let mas: ComparativoMes['masCrecio'] = null;
  if (!sinAnterior) {
    for (const [id, h] of Object.entries(act.porHabito)) {
      const a = ant.porHabito[id];
      if (!a) continue;
      const delta = Math.round(h.pct - a.pct);
      if (delta > 0 && (!mas || delta > mas.delta)) mas = { nombre: h.nombre, delta };
    }
  }
  return { vsAnterior: sinAnterior ? null : act.valorGeneral - ant.valorGeneral, masCrecio: mas };
}
