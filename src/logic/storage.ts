import AsyncStorage from '@react-native-async-storage/async-storage';
import { EXERCISES } from '../data/exercises';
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
  return { ...base, ...parsed, settings: { ...base.settings, ...parsed.settings } };
}

export async function saveState(state: AppState): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
}
