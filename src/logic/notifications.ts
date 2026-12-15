import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { BLOCK_LABEL } from '../data/exercises';
import { addDays, dayKey } from './dates';
import { blockForSlot, enabledExercises, isTravel, missedYesterday, slotStatus, slotTime, slotsFor } from './plan';
import type { AppState } from './types';

export const CHANNEL_ID = 'snacks';
export const CATEGORY_ID = 'snack';
export const ACTION_DONE = 'hecho';
export const ACTION_SNOOZE = 'posponer';
export const ACTION_SKIP = 'saltar';
export const HABIT_CHECK = 'habitos';

/** Días hacia adelante que se programan. Se reprograma al abrir la app y con cada cambio. */
const DAYS_AHEAD = 3;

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
    { identifier: ACTION_DONE, buttonTitle: 'Hacer ahora', options: { opensAppToForeground: true } },
    { identifier: ACTION_SNOOZE, buttonTitle: `+${snoozeMinutes} min`, options: { opensAppToForeground: true } },
    { identifier: ACTION_SKIP, buttonTitle: 'Saltar', options: { opensAppToForeground: true } },
  ]);

  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

function snackContent(state: AppState, ref: SnackRef, snoozed: boolean, firstOfDay: boolean): Notifications.NotificationContentInput {
  const travel = isTravel(state, ref.date);
  const block = blockForSlot(state, ref.slot);
  const names = travel ? ['Sentadillas', 'Malasana'] : block ? enabledExercises(state, block).map((e) => e.name) : [];
  let title = travel ? 'Movete: snack mínimo de viaje' : `Movete: ${block ? BLOCK_LABEL[block] : 'snack'}`;
  if (snoozed) title = `Pospuesto · ${title}`;
  let body = names.join(' · ');
  if (firstOfDay && !travel && missedYesterday(state, ref.date)) body = `Ayer no hubo: hoy alcanza con el mínimo. ${body}`;
  return { title, body, data: { date: ref.date, slot: ref.slot }, categoryIdentifier: CATEGORY_ID };
}

/** Cancela todo y vuelve a programar según el estado. Idempotente. */
export async function rescheduleAll(state: AppState, now = new Date()): Promise<number> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  const paused = state.settings.pausedUntil ?? 0;
  let count = 0;

  for (let d = 0; d < DAYS_AHEAD; d++) {
    const date = dayKey(addDays(now, d));
    let first = true;
    for (const slot of slotsFor(state, date)) {
      const when = slotTime(date, slot, state.settings);
      if (when <= now || when.getTime() < paused) continue;
      if (slotStatus(state, date, slot, now) !== 'proximo') continue;
      if (!isTravel(state, date) && !blockForSlot(state, slot)) continue;
      await Notifications.scheduleNotificationAsync({
        content: snackContent(state, { date, slot }, false, first),
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: CHANNEL_ID },
      });
      first = false;
      count++;
    }

    // Aviso diario para marcar hábitos propios.
    if (state.habits.some((h) => !h.archived)) {
      const when = new Date(addDays(now, d));
      when.setHours(state.settings.habitCheckHour, 0, 0, 0);
      if (when > now && when.getTime() >= paused) {
        await Notifications.scheduleNotificationAsync({
          content: { title: 'Movete: hábitos del día', body: 'Marcá cómo te fue hoy.', data: { type: HABIT_CHECK } },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: CHANNEL_ID },
        });
        count++;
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
    count++;
  }
  return count;
}

export type NotificationTarget = { kind: 'snack'; ref: SnackRef } | { kind: 'habits' } | null;

export function targetFromResponse(r: Notifications.NotificationResponse): NotificationTarget {
  const data = r.notification.request.content.data as Record<string, unknown> | undefined;
  if (!data) return null;
  if (data.type === HABIT_CHECK) return { kind: 'habits' };
  if (typeof data.date === 'string' && typeof data.slot === 'number') return { kind: 'snack', ref: { date: data.date, slot: data.slot } };
  return null;
}
