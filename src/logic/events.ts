/**
 * Log de eventos: todo lo que pasa, crudo, sin editar nunca.
 * Las métricas se calculan después (en el teléfono o exportando).
 */
import type { AppState } from './types';

export type EventType =
  | 'log_inicio'
  | 'punto_decision'
  | 'reprogramacion'
  | 'aviso_respuesta'
  | 'elegir'
  | 'snack_inicio'
  | 'snack_fin'
  | 'snack_abandonado'
  | 'habito_marcado'
  | 'casilla_marcada'
  | 'detalle_visto'
  | 'progresion'
  | 'desbloqueo'
  | 'ejercicio_activado'
  | 'config_cambiada'
  | 'semana_vista'
  | 'app_abierta'
  | 'app_cerrada'
  | 'pantalla'
  | 'experimento'
  | 'nota'
  | 'dato_destapado'
  | 'ancla'
  | 'sistema';

export interface LogEvent {
  id?: number;
  ts: number; // epoch ms (UTC)
  tz: number; // minutos respecto de UTC (p. ej. -180 en Argentina)
  dia: string; // YYYY-MM-DD local
  tipo: EventType;
  datos: Record<string, unknown>;
  v: string; // versión de la app
  exp: string; // ids de experimentos activos, separados por coma
}

/** Punto de decisión: cada hora prevista, con o sin aviso. */
export interface DecisionPoint {
  date: string;
  slot: number;
  hour: number;
  at: number; // epoch ms de la hora prevista
  elegible: boolean;
  /** Por qué no hubo aviso, si no hubo. */
  motivo: 'ok' | 'pausa' | 'dia_completo' | 'ya_respondido' | 'raleo' | 'sin_aviso_experimento';
  expId?: string;
  condicion?: 'aviso' | 'sin_aviso';
  prob?: number; // probabilidad de "sin aviso" usada en el sorteo
  avisado: boolean;
  ignoradosSeguidos: number;
}

type Draft = { tipo: EventType; datos: Record<string, unknown> };

/** Eventos que se deducen de comparar el estado antes y después de un cambio. Puro. */
export function diffEvents(prev: AppState, next: AppState): Draft[] {
  if (prev === next) return [];
  const out: Draft[] = [];

  for (const k of Object.keys({ ...prev.settings, ...next.settings }) as (keyof AppState['settings'])[]) {
    if (prev.settings[k] !== next.settings[k]) out.push({ tipo: 'config_cambiada', datos: { campo: k, antes: prev.settings[k] ?? null, despues: next.settings[k] ?? null } });
  }

  const known = new Set(prev.progression.map((p) => `${p.week}|${p.exerciseId}`));
  for (const p of next.progression) if (!known.has(`${p.week}|${p.exerciseId}`)) out.push({ tipo: 'progresion', datos: { ...p } });

  const unlocked = new Set(prev.unlockLog.map((u) => u.exerciseId));
  for (const u of next.unlockLog) if (!unlocked.has(u.exerciseId)) out.push({ tipo: 'desbloqueo', datos: { ...u } });

  for (const id of Object.keys(next.exercises)) {
    const a = prev.exercises[id];
    const b = next.exercises[id];
    if (a && b && a.enabled !== b.enabled) out.push({ tipo: 'ejercicio_activado', datos: { ejercicio: id, activo: b.enabled } });
  }

  const prevHabits = new Map(prev.habits.map((h) => [h.id, h]));
  for (const h of next.habits) {
    const p = prevHabits.get(h.id);
    if (!p) {
      out.push({ tipo: 'habito_marcado', datos: { habito: h.id, nombre: h.name, accion: 'creado', tipoHabito: h.kind } });
      continue;
    }
    if (p.archived !== h.archived) out.push({ tipo: 'habito_marcado', datos: { habito: h.id, accion: h.archived ? 'archivado' : 'reactivado' } });
    if (p.days !== h.days) {
      const before = new Set(p.days);
      const after = new Set(h.days);
      for (const d of h.days) if (!before.has(d)) out.push({ tipo: 'habito_marcado', datos: { habito: h.id, dia: d, valor: true } });
      for (const d of p.days) if (!after.has(d)) out.push({ tipo: 'habito_marcado', datos: { habito: h.id, dia: d, valor: false } });
    }
  }

  for (const [dia, r] of Object.entries(next.reveals ?? {})) {
    const p = prev.reveals?.[dia];
    if (r.dato && r.dato !== p?.dato) out.push({ tipo: 'dato_destapado', datos: { dia, casilla: r.dato, cual: 'dato' } });
    if (r.dato2 && r.dato2 !== p?.dato2) out.push({ tipo: 'dato_destapado', datos: { dia, casilla: r.dato2, cual: 'segundo' } });
  }
  for (const id of Object.keys({ ...(prev.anchors ?? {}), ...(next.anchors ?? {}) })) {
    const a = prev.anchors?.[id], b = next.anchors?.[id];
    if (a !== b) out.push({ tipo: 'ancla', datos: { casilla: id, antes: a ?? null, despues: b ?? null } });
  }

  const prevExp = new Map((prev.experiments ?? []).map((e) => [e.id, e]));
  for (const e of next.experiments ?? []) {
    const p = prevExp.get(e.id);
    if (!p) out.push({ tipo: 'experimento', datos: { accion: 'alta', ...e } });
    else if (p.status !== e.status) out.push({ tipo: 'experimento', datos: { accion: 'cierre', id: e.id, decision: e.decision ?? null, resultado: e.result ?? null } });
  }
  return out;
}

export function csvEscape(v: unknown): string {
  if (v === null || v === undefined) return '';
  const s = typeof v === 'string' ? v : typeof v === 'object' ? JSON.stringify(v) : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(header: string[], rows: unknown[][]): string {
  return [header.join(','), ...rows.map((r) => r.map(csvEscape).join(','))].join('\n') + '\n';
}
