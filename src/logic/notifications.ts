import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { BLOCK_LABEL } from '../data/exercises';
import { addDays, blockForSlot, dayKey, enabledExercises, slotHours, slotStatus, slotTime } from './plan';
import type { AppState } from './types';

export const CHANNEL_ID = 'snacks';
export const CATEGORY_ID = 'snack';
export const ACTION_DONE = 'hecho';
export const ACTION_SNOOZE = 'posponer';
export const ACTION_SKIP = 'saltar';

/** Días hacia adelante que se programan. Se reprograma cada vez que se abre la app o cambia el estado. */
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

function content(state: AppState, ref: SnackRef, snoozed: boolean): Notifications.NotificationContentInput {
  const block = blockForSlot(ref.slot);
  const names = enabledExercises(state, block).map((e) => e.name);
  return {
    title: `${snoozed ? 'Pospuesto · ' : ''}Movete: ${BLOCK_LABEL[block]}`,
    body: names.join(' · ') || 'Snack de movimiento',
    data: { date: ref.date, slot: ref.slot },
    categoryIdentifier: CATEGORY_ID,
  };
}

/** Cancela todo y vuelve a programar según el estado. Idempotente. */
export async function rescheduleAll(state: AppState, now = new Date()): Promise<number> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  const paused = state.settings.pausedUntil ?? 0;
  let count = 0;

  for (let d = 0; d < DAYS_AHEAD; d++) {
    const date = dayKey(addDays(now, d));
    for (let slot = 0; slot < slotHours(state.settings).length; slot++) {
      const when = slotTime(date, slot, state.settings);
      if (when <= now || when.getTime() < paused) continue;
      if (slotStatus(state, date, slot, now) !== 'proximo') continue;
      if (enabledExercises(state, blockForSlot(slot)).length === 0) continue;
      await Notifications.scheduleNotificationAsync({
        content: content(state, { date, slot }, false),
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: CHANNEL_ID },
      });
      count++;
    }
  }

  for (const s of state.snoozes) {
    if (s.at <= now.getTime()) continue;
    const st = slotStatus(state, s.date, s.slot, now);
    if (st === 'hecho' || st === 'salteado') continue;
    const at = Math.max(s.at, paused);
    await Notifications.scheduleNotificationAsync({
      content: content(state, s, true),
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(at), channelId: CHANNEL_ID },
    });
    count++;
  }
  return count;
}

export function refFromResponse(r: Notifications.NotificationResponse): SnackRef | null {
  const data = r.notification.request.content.data as Partial<SnackRef> | undefined;
  if (!data || typeof data.date !== 'string' || typeof data.slot !== 'number') return null;
  return { date: data.date, slot: data.slot };
}
