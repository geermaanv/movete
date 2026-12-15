/**
 * Log local en SQLite: una fila por evento, nunca se edita ni se borra.
 * También guarda los puntos de decisión programados hasta que pasa su hora (tabla plan).
 */
import Constants from 'expo-constants';
import * as SQLite from 'expo-sqlite';
import { dayKey } from './dates';
import type { DecisionPoint, EventType, LogEvent } from './events';

const APP_VERSION = Constants.expoConfig?.version ?? '?';

let db: SQLite.SQLiteDatabase | null = null;
let context = { exp: '' };

function open(): SQLite.SQLiteDatabase {
  if (db) return db;
  db = SQLite.openDatabaseSync('movete-log.db');
  db.execSync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS eventos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ts INTEGER NOT NULL,
      tz INTEGER NOT NULL,
      dia TEXT NOT NULL,
      tipo TEXT NOT NULL,
      datos TEXT NOT NULL,
      v TEXT NOT NULL,
      exp TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS eventos_tipo ON eventos (tipo, ts);
    CREATE TABLE IF NOT EXISTS plan (
      clave TEXT PRIMARY KEY,
      at INTEGER NOT NULL,
      datos TEXT NOT NULL
    );
  `);
  const first = db.getFirstSync<{ n: number }>('SELECT COUNT(*) AS n FROM eventos');
  if (!first || first.n === 0) insert('log_inicio', { nota: 'inicio del log local (v1.2)' });
  return db;
}

function insert(tipo: EventType, datos: Record<string, unknown>, at = new Date()): void {
  db!.runSync(
    'INSERT INTO eventos (ts, tz, dia, tipo, datos, v, exp) VALUES (?, ?, ?, ?, ?, ?, ?)',
    at.getTime(), -at.getTimezoneOffset(), dayKey(at), tipo, JSON.stringify(datos), APP_VERSION, context.exp,
  );
}

/** Ids de experimentos activos que se estampan en cada evento. */
export function setLogContext(exp: string): void {
  context = { exp };
}

/** Registra un evento. Nunca tira: un error de log no puede romper la app. */
export function logEvent(tipo: EventType, datos: Record<string, unknown> = {}, at?: Date): void {
  try {
    open();
    insert(tipo, datos, at);
  } catch {
    // sin log antes que sin app
  }
}

type Row = { id: number; ts: number; tz: number; dia: string; tipo: EventType; datos: string; v: string; exp: string };

export function allEvents(tipos?: EventType[]): LogEvent[] {
  try {
    const d = open();
    const rows = tipos?.length
      ? d.getAllSync<Row>(`SELECT * FROM eventos WHERE tipo IN (${tipos.map(() => '?').join(',')}) ORDER BY id`, ...tipos)
      : d.getAllSync<Row>('SELECT * FROM eventos ORDER BY id');
    return rows.map((r) => ({ ...r, datos: JSON.parse(r.datos) as Record<string, unknown> }));
  } catch {
    return [];
  }
}

export function logStats(): { count: number; firstTs: number | null } {
  try {
    const r = open().getFirstSync<{ n: number; first: number | null }>('SELECT COUNT(*) AS n, MIN(ts) AS first FROM eventos');
    return { count: r?.n ?? 0, firstTs: r?.first ?? null };
  } catch {
    return { count: 0, firstTs: null };
  }
}

/**
 * Pasa al log los puntos de decisión cuya hora ya llegó, con lo último que se programó para ellos.
 * Se llama al abrir la app y antes de reprogramar.
 */
export function reconcilePlan(now = new Date()): number {
  try {
    const d = open();
    const due = d.getAllSync<{ clave: string; at: number; datos: string }>('SELECT * FROM plan WHERE at <= ? ORDER BY at', now.getTime());
    d.withTransactionSync(() => {
      for (const r of due) {
        insert('punto_decision', JSON.parse(r.datos) as Record<string, unknown>, new Date(r.at));
        d.runSync('DELETE FROM plan WHERE clave = ?', r.clave);
      }
    });
    return due.length;
  } catch {
    return 0;
  }
}

/** Reemplaza los puntos futuros por los recién programados. Devuelve true si cambió algo. */
export function savePlan(points: DecisionPoint[], now = new Date()): boolean {
  try {
    const d = open();
    reconcilePlan(now);
    const before = d.getAllSync<{ clave: string; datos: string }>('SELECT clave, datos FROM plan ORDER BY clave');
    const next = points.filter((p) => p.at > now.getTime()).map((p) => ({ clave: `${p.date}#${p.slot}`, at: p.at, datos: JSON.stringify(p) }));
    const sig = (xs: { clave: string; datos: string }[]) => xs.map((x) => `${x.clave}=${x.datos}`).sort().join('|');
    // ignoradosSeguidos cambia sin cambiar qué se avisa: no cuenta como reprogramación.
    const strip = (s: string) => s.replace(/"ignoradosSeguidos":\d+,?/, '');
    const changed = sig(before.map((x) => ({ ...x, datos: strip(x.datos) }))) !== sig(next.map((x) => ({ ...x, datos: strip(x.datos) })));
    d.withTransactionSync(() => {
      d.runSync('DELETE FROM plan WHERE at > ?', now.getTime());
      for (const p of next) d.runSync('INSERT OR REPLACE INTO plan (clave, at, datos) VALUES (?, ?, ?)', p.clave, p.at, p.datos);
    });
    return changed;
  } catch {
    return false;
  }
}
