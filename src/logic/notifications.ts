import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { boardItems, dayBoard } from './board';
import { dayKey } from './dates';
import { planDecisions } from './decisions';
import type { DecisionPoint } from './events';
import { unitHash } from './experiments';
import type { AppState } from './types';

export const CHANNEL_ID = 'snacks';
/** Aviso de la noche (v1.3). */
export const EVENING = 'noche';
/** Aviso de hábitos de la v1.2: se trata igual que el de la noche. */
export const HABIT_CHECK = 'habitos';

export async function setupNotifications(): Promise<boolean> {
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
      name: 'Aviso de la noche',
      // Exportado vía `export *` desde un archivo de tipos; el plugin de import no lo ve, tsc sí.
      // eslint-disable-next-line import/namespace
      importance: Notifications.AndroidImportance.HIGH,
    });
  }

  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

const TITLES = ['¿Cómo te fue hoy?', 'El tablero de hoy', 'Antes de cerrar el día', 'Un vistazo al tablero'];

function names(list: string[]): string {
  if (list.length <= 3) return list.join(', ');
  return `${list.slice(0, 3).join(', ')} y ${list.length - 3} más`;
}

export function eveningContent(state: AppState, date: string, isToday: boolean): Notifications.NotificationContentInput {
  const items = boardItems(state);
  const b = dayBoard(state, date, items);
  const title = TITLES[Math.floor(unitHash(date) * TITLES.length)];
  const empty = items.filter((_, i) => b.marks[i] === '').map((x) => x.label);
  const body = isToday && b.ok > 0
    ? `${b.ok} en verde. Sin marcar: ${names(empty)}.`
    : isToday
      ? `Sin marcar: ${names(empty)}.`
      : 'Marcá cómo te fue en el tablero.';
  return { title, body, data: { type: EVENING, date } };
}

/** Cancela todo y vuelve a programar según el estado. Idempotente. Devuelve los puntos de decisión. */
export async function rescheduleAll(state: AppState, now = new Date()): Promise<DecisionPoint[]> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  const points = planDecisions(state, now);
  const todayKey = dayKey(now);
  for (const p of points) {
    if (!p.avisado) continue;
    await Notifications.scheduleNotificationAsync({
      content: eveningContent(state, p.date, p.date === todayKey),
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(p.at), channelId: CHANNEL_ID },
    });
  }
  return points;
}

export type NotificationTarget = { kind: 'noche'; date?: string } | null;

export function targetFromResponse(r: Notifications.NotificationResponse): NotificationTarget {
  const data = r.notification.request.content.data as Record<string, unknown> | undefined;
  if (!data) return null;
  if (data.type === EVENING || data.type === HABIT_CHECK) return { kind: 'noche', date: typeof data.date === 'string' ? data.date : undefined };
  // Avisos por hora pendientes de la v1.2: abren el tablero.
  if (typeof data.date === 'string') return { kind: 'noche', date: data.date };
  return null;
}
