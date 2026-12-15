import type { Block } from '../data/exercises';

export interface Settings {
  startHour: number; // 9
  endHour: number; // 19 (último snack a esa hora como máximo)
  intervalHours: number; // 2
  snoozeMinutes: number; // 30
  pausedUntil?: number; // epoch ms (modo llamada)
  travelUntil?: string; // YYYY-MM-DD inclusive (modo viaje: solo el mínimo)
  habitCheckHour: number; // 21: aviso diario para marcar hábitos
}

export type HabitKind = 'hacer' | 'evitar';

/** Hábito simple estilo Loop: se marca sí/no por día. "evitar" = cumplido si no lo hiciste. */
export interface Habit {
  id: string;
  name: string;
  kind: HabitKind;
  archived: boolean;
  createdAt: string;
  days: string[]; // días cumplidos
}

export interface ExerciseState {
  enabled: boolean; // desbloqueado y activo
  unlocked: boolean;
  dailyTarget: number;
}

export type Effort = 'facil' | 'justo' | 'costo';
export type Technique = 'limpia' | 'regular';

export interface SnackLog {
  id: string;
  ts: number;
  date: string; // YYYY-MM-DD local
  slot: number; // -1 = snack mínimo fuera de horario
  block: Block | 'minimo';
  sets: { exerciseId: string; amount: number }[];
  canTalk: boolean;
  technique: Technique;
  effort: Effort;
}

export interface Snooze {
  date: string;
  slot: number;
  at: number; // epoch ms
}

export interface ProgressionChange {
  week: string;
  exerciseId: string;
  from: number;
  to: number;
  reason: string;
}

export interface AppState {
  version: 1;
  settings: Settings;
  exercises: Record<string, ExerciseState>;
  logs: SnackLog[];
  skipped: { date: string; slot: number }[];
  snoozes: Snooze[];
  snoozeCount: Record<string, number>; // por hora del snack, p. ej. "15"
  lastProgressionWeek?: string;
  progression: ProgressionChange[];
  unlockLog: { date: string; exerciseId: string }[];
  habits: Habit[];
  settingsVersion?: number;
}
