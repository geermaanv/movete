import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { addDays } from './dates';
import { EXERCISE_BY_ID } from '../data/exercises';
import { DAYS_AHEAD, planDecisions } from './decisions';
import type { DecisionPoint } from './events';
import { blockNeeds, isTravel, missedYesterday, slotStatus } from './plan';
import type { AppState } from './types';

export const CHANNEL_ID = 'snacks';
export const CATEGORY_ID = 'snack';
export const ACTION_MIN = 'un_minuto';
export const ACTION_FULL = 'tres_minutos';
export const ACTION_SNOOZE = 'posponer';
export const HABIT_CHECK = 'habitos';


export interface SnackRef {
  date: string;
  slot: number;
}

export async function setupNotifications(snoozeMinutes: number): Promise<boolean> {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Snacks de movimiento',
      // Exportado vía `export *` desde un archivo de tipos; el plugin de import no lo ve, tsc sí.
      // eslint-disable-next-line import/namespace
      importance: Notifications.AndroidImportance.HIGH,
    });
  }

  // Los botones abren la app: así la acción se procesa aunque la app estuviera cerrada.
  await Notifications.setNotificationCategoryAsync(CATEGORY_ID, [
    { identifier: ACTION_MIN, buttonTitle: '1 min', options: { opensAppToForeground: true } },
    { identifier: ACTION_FULL, buttonTitle: '3 min', options: { opensAppToForeground: true } },
    { identifier: ACTION_SNOOZE, buttonTitle: `+${snoozeMinutes} min`, options: { opensAppToForeground: true } },
  ]);

  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

/** "Te falta: 12 sentadillas · 40 s malasana" (los ejercicios más atrasados). */
export function pendingSummary(state: AppState, date: string, max = 3): string {
  const parts: string[] = [];
  for (const b of blockNeeds(state, date)) {
    for (const it of b.items) {
      if (it.remaining <= 0) continue;
      const ex = EXERCISE_BY_ID[it.exerciseId];
      parts.push(ex.unit === 'seg' ? `${it.remaining} s ${ex.name.toLowerCase()}` : `${it.remaining} ${ex.name.toLowerCase()}`);
    }
  }
  return parts.slice(0, max).join(' · ');
}

function snackContent(state: AppState, ref: SnackRef, snoozed: boolean, firstOfDay: boolean): Notifications.NotificationContentInput {
  const travel = isTravel(state, ref.date);
  let title = travel ? 'Movete: snack mínimo de viaje' : '¿Para qué estás?';
  if (snoozed) title = `Pospuesto · ${title}`;
  const pending = pendingSummary(state, ref.date);
  let body = travel ? '5 sentadillas y 30 s de malasana.' : pending ? `Te falta: ${pending}` : 'Elegí un snack.';
  if (firstOfDay && !travel && missedYesterday(state, ref.date)) body = `Ayer no hubo: hoy alcanza con 1 min. ${body}`;
  return { title, body, data: { date: ref.date, slot: ref.slot, snoozed }, categoryIdentifier: CATEGORY_ID };
}

/** Cancela todo y vuelve a programar según el estado. Idempotente. Devuelve los puntos de decisión programados. */
export async function rescheduleAll(state: AppState, now = new Date()): Promise<DecisionPoint[]> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  const paused = state.settings.pausedUntil ?? 0;
  const points = planDecisions(state, now);
  const firstOfDay = new Set<string>();

  for (const p of points) {
    if (!p.avisado) continue;
    const first = !firstOfDay.has(p.date);
    firstOfDay.add(p.date);
    await Notifications.scheduleNotificationAsync({
      content: snackContent(state, { date: p.date, slot: p.slot }, false, first),
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(p.at), channelId: CHANNEL_ID },
    });
  }

  // Aviso diario para marcar hábitos propios.
  for (let d = 0; d < DAYS_AHEAD; d++) {
    if (state.habits.some((h) => !h.archived)) {
      const when = new Date(addDays(now, d));
      when.setHours(state.settings.habitCheckHour, 0, 0, 0);
      if (when > now && when.getTime() >= paused) {
        await Notifications.scheduleNotificationAsync({
          content: { title: 'Movete: hábitos del día', body: 'Marcá cómo te fue hoy.', data: { type: HABIT_CHECK } },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: CHANNEL_ID },
        });
      }
    }
  }

  for (const s of state.snoozes) {
    if (s.at <= now.getTime()) continue;
    const st = slotStatus(state, s.date, s.slot, now);
    if (st === 'hecho' || st === 'salteado') continue;
    await Notifications.scheduleNotificationAsync({
      content: snackContent(state, s, true, false),
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(Math.max(s.at, paused)), channelId: CHANNEL_ID },
    });
  }
  return points;
}

export type NotificationTarget = { kind: 'snack'; ref: SnackRef; snoozed: boolean } | { kind: 'habits' } | null;

export function targetFromResponse(r: Notifications.NotificationResponse): NotificationTarget {
  const data = r.notification.request.content.data as Record<string, unknown> | undefined;
  if (!data) return null;
  if (data.type === HABIT_CHECK) return { kind: 'habits' };
  if (typeof data.date === 'string' && typeof data.slot === 'number') return { kind: 'snack', ref: { date: data.date, slot: data.slot }, snoozed: data.snoozed === true };
  return null;
}
