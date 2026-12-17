import AsyncStorage from '@react-native-async-storage/async-storage';
import { EXERCISES } from '../data/exercises';
import { dayKey } from './dates';
import { migrar } from './estado2';
import { defaultState } from './plan';
import type { AppState } from './types';

const KEY = 'movete.state.v1';

export async function loadState(): Promise<AppState> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return defaultState();
  const parsed = JSON.parse(raw) as AppState;
  // Ejercicios agregados en versiones nuevas del catálogo.
  const base = defaultState();
  for (const e of EXERCISES) if (!parsed.exercises[e.id]) parsed.exercises[e.id] = base.exercises[e.id];
  // Hábitos importados de Loop que todavía no estén.
  const habits = parsed.habits ?? [];
  for (const h of base.habits) if (!habits.some((x) => x.id === h.id)) habits.push(h);
  // v1.1: aviso cada hora con opciones (antes cada 2 h con rotación de bloques).
  if (!parsed.settingsVersion) parsed.settings = { ...parsed.settings, intervalHours: 1 };
  const next: AppState = { ...base, ...parsed, settingsVersion: 2, habits, settings: { ...base.settings, ...parsed.settings } };
  // 2.0: roles de cada hábito. Se arma una vez desde lo que ya hay; no se toca ninguna marca ni historial.
  return { ...next, dia2: parsed.dia2 ?? migrar(next, dayKey(new Date())) };
}

export async function saveState(state: AppState): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
}
