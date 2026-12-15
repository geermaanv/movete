/** Fecha local YYYY-MM-DD. */
export function dayKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function parseDayKey(k: string): Date {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

export function addDaysKey(k: string, n: number): string {
  return dayKey(addDays(parseDayKey(k), n));
}

/** Semana ISO, p. ej. "2026-W51". */
export function isoWeek(d: Date): string {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((t.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${t.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

/** Lunes (local) de la semana de d. */
export function mondayOf(d: Date): Date {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = r.getDay() || 7;
  return addDays(r, 1 - day);
}

export function weekDays(monday: Date): string[] {
  return Array.from({ length: 7 }, (_, i) => dayKey(addDays(monday, i)));
}

export const WEEKDAY = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
/** Plural: "los lunes", "los sábados". */
export function weekdayPlural(i: number): string {
  const w = WEEKDAY[i];
  return w.endsWith('s') ? w : `${w}s`;
}

export const WEEKDAY_SHORT = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
export const MONTH = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export function formatDay(k: string): string {
  const d = parseDayKey(k);
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
}
