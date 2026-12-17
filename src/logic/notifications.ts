import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { boardItems, dayBoard } from './board';
import { addDays, dayKey, parseDayKey } from './dates';
import { planDecisions } from './decisions';
import type { DecisionPoint } from './events';
import { unitHash } from './experiments';
import { dia2De } from './estado2';
import { HORAS_AVISO, franja, propuesta, tasasPorDia, textoAviso } from './plan2';
import type { AppState } from './types';

export const CHANNEL_ID = 'snacks';
/** Aviso de la noche (v1.3). */
export const EVENING = 'noche';
/** Aviso de hábitos de la v1.2: se trata igual que el de la noche. */
export const HABIT_CHECK = 'habitos';
/** Avisos opcionales del plan del día (9:00 y 18:00). */
export const PLAN = 'plan';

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
  if (state.planAvisos?.activo) await programarPlan(state, now);
  return points;
}

/** Hasta 2 avisos por día (9:00 y 18:00) con la propuesta del día. El de las 18 no sale si el día ya está en verde. */
async function programarPlan(state: AppState, now: Date) {
  const hoy = dayKey(now);
  const e = dia2De(state, hoy);
  const tasas = tasasPorDia(state, e, hoy);
  for (let d = 0; d < 3; d++) {
    const fecha = dayKey(addDays(now, d));
    const p = propuesta(state, e, fecha, hoy, tasas);
    if (p.items.length === 0) continue;
    for (const h of HORAS_AVISO) {
      const when = parseDayKey(fecha);
      when.setHours(h, 0, 0, 0);
      if (when <= now) continue;
      if (fecha === hoy && !p.mostrar) continue;
      const { title, body } = textoAviso(p);
      await Notifications.scheduleNotificationAsync({
        content: { title, body, data: { type: PLAN, date: fecha, slot: franja(fecha, h) } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: CHANNEL_ID },
      });
    }
  }
}

export type NotificationTarget = { kind: 'noche' | 'plan'; date?: string; slot?: string } | null;

export function targetFromResponse(r: Notifications.NotificationResponse): NotificationTarget {
  const data = r.notification.request.content.data as Record<string, unknown> | undefined;
  if (!data) return null;
  if (data.type === PLAN) return { kind: 'plan', date: typeof data.date === 'string' ? data.date : undefined, slot: typeof data.slot === 'string' ? data.slot : undefined };
  if (data.type === EVENING || data.type === HABIT_CHECK) return { kind: 'noche', date: typeof data.date === 'string' ? data.date : undefined };
  // Avisos por hora pendientes de la v1.2: abren el tablero.
  if (typeof data.date === 'string') return { kind: 'noche', date: data.date };
  return null;
}
