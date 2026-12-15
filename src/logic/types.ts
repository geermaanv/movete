import type { Block } from '../data/exercises';

export interface Settings {
  startHour: number; // 9
  endHour: number; // 19 (último snack a esa hora como máximo)
  intervalHours: number; // 2
  snoozeMinutes: number; // 30
  pausedUntil?: number; // epoch ms
}

export interface ExerciseState {
  enabled: boolean;
  dailyTarget: number;
}

export type Effort = 'facil' | 'justo' | 'costo';
export type Technique = 'limpia' | 'regular';

export interface SnackLog {
  id: string;
  ts: number;
  date: string; // YYYY-MM-DD local
  slot: number;
  block: Block;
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
  lastProgressionWeek?: string;
  progression: ProgressionChange[];
}
