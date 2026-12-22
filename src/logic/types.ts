import type { Block } from '../data/exercises';
import type { Estado2 } from './estado2';

export interface Settings {
  startHour: number; // 9
  endHour: number; // 19 (último snack a esa hora como máximo)
  intervalHours: number; // 2
  snoozeMinutes: number; // 30
  pausedUntil?: number; // epoch ms (modo llamada)
  travelUntil?: string; // YYYY-MM-DD inclusive (modo viaje: solo el mínimo)
  habitCheckHour: number; // 21: aviso diario para marcar hábitos
}

/** Estado del aviso del corazón: se apaga solo tras 7 días ignorados seguidos. */
export interface PlanAvisos {
  activo: boolean;
  ignorados: number;
  /** Días en que se tocó el aviso (YYYY-MM-DD). */
  tocados: string[];
  /** Último día cerrado ya contado (YYYY-MM-DD). */
  procesado: string;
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
  // v1.5 (editor de texto): sin unidad = sí/no.
  unit?: string;
  target?: number;
  /** Incremento por semana (si se cumplió la semana). */
  inc?: number;
  /** Mínimo en viaje. */
  min?: number;
  /** Etiqueta libre. */
  group?: string;
  /** Cómo se hace (texto libre). */
  how?: string;
  /** 2.0: el hábito se marca cargando un valor (peso, cintura). Sin esto es Sí/No o Cantidad. */
  valor?: { unit: string; paso: number };
}

export interface ExerciseState {
  enabled: boolean; // desbloqueado y activo
  unlocked: boolean;
  dailyTarget: number;
  // v1.5 (editor de texto): lo que no está, sale del catálogo.
  label?: string;
  inc?: number;
  min?: number;
  group?: string;
  how?: string;
}

export type Effort = 'facil' | 'justo' | 'costo';
export type Technique = 'limpia' | 'regular';

/** De dónde salió un snack: clave para no atribuirle al aviso lo que ibas a hacer igual. */
export type SnackSource = 'aviso' | 'aviso_1min' | 'aviso_3min' | 'aviso_pospuesto' | 'app' | 'otro' | 'tablero';

/** Estado de una casilla del tablero (v1.3). "ok" no se guarda acá: sale de los snacks o de los días del hábito. */
/** "no" y "skip" quedan solo para leer datos viejos: se leen como no hecho. */
export type StoredMark = 'no' | 'skip' | 'vacio';
/** Dos estados: hecho o no hecho (''). Las marcas viejas "no" y "salteado" se leen como no hecho. */
export type Mark = 'ok' | '';

export interface SnackLog {
  id: string;
  ts: number; // al guardar
  startTs?: number; // al abrir el snack (v1.2+)
  source?: SnackSource; // v1.2+
  context?: string; // v1.2+: dónde estabas (opcional)
  date: string; // YYYY-MM-DD local
  slot: number; // -1 = snack mínimo fuera de horario
  block: Block | 'minimo';
  sets: { exerciseId: string; amount: number }[];
  canTalk?: boolean; // legado: ya no se usa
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
  unlockLog: { date: string; exerciseId: string; manual?: boolean }[];
  habits: Habit[];
  settingsVersion?: number;
  experiments?: Experiment[];
  /** Tablero (v1.3): por casilla y día, "no", "salteado" o "vacío" forzado. */
  marks?: Record<string, Record<string, StoredMark>>;
  /** Motivación (v1.4): por día, qué casilla destapó el dato del día y el segundo dato (todo verde). */
  reveals?: Record<string, { dato?: string; dato2?: string }>;
  /** "Lo hago después de…" (v1.4): por casilla, la rutina a la que se ata. */
  anchors?: Record<string, string>;
  /** Orden del tablero (v1.5): ids de casilla ("ex:…", "h:…"). Lo que no está va al final. */
  order?: string[];
  /** 2.0: estado de cada hábito (foco, extra, incorporado, abandonado), foto de roles por día y respuestas. */
  dia2?: Estado2;
  /** Aviso opcional del corazón del día (2.1): uno por día, 9:00. */
  planAvisos?: PlanAvisos;
  /** 2.0: valores cargados de los hábitos de tipo Valor: casilla ("h:<id>") → día → valor. */
  valores?: Record<string, Record<string, number>>;
}

// ---------- Laboratorio ----------

export type ExperimentTemplate = 'aviso' | 'intervalo' | 'mosaico' | 'noche';
export type ExperimentKind = 'por_hora' | 'semanal';
export type ExperimentDecision = 'adoptar' | 'descartar' | 'repetir';

export interface Experiment {
  id: string;
  template: ExperimentTemplate;
  kind: ExperimentKind;
  hypothesis: string; // escrita antes de empezar
  createdAt: number;
  start: string; // YYYY-MM-DD (lunes para los semanales)
  end?: string;
  seed: number;
  /** por_hora: probabilidad de NO avisar en una hora elegible. */
  pSilent?: number;
  /** intervalo: valor original para restaurar al cerrar. */
  savedInterval?: number;
  status: 'activo' | 'cerrado';
  decision?: ExperimentDecision;
  /** Resultado congelado al cerrar (texto), también se usa como descubrimiento. */
  result?: string;
}
