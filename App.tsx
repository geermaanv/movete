import * as Notifications from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, ToastAndroid, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ACTION_MIN, ACTION_SNOOZE, setupNotifications, targetFromResponse } from './src/logic/notifications';
import { dayKey } from './src/logic/dates';
import { currentSlot, slotHours } from './src/logic/plan';
import { StoreProvider, useStore } from './src/logic/store';
import { AjustesScreen } from './src/screens/AjustesScreen';
import { ElegirScreen, SnackChoice } from './src/screens/ElegirScreen';
import { HabitosScreen } from './src/screens/HabitosScreen';
import { HoyScreen } from './src/screens/HoyScreen';
import { ProgresoScreen } from './src/screens/ProgresoScreen';
import { SemanaScreen } from './src/screens/SemanaScreen';
import { SnackScreen } from './src/screens/SnackScreen';
import { C, s } from './src/ui/theme';

type Tab = 'hoy' | 'semana' | 'habitos' | 'progreso' | 'ajustes';
const TABS: [Tab, string][] = [
  ['hoy', 'Hoy'],
  ['semana', 'Semana'],
  ['habitos', 'Hábitos'],
  ['progreso', 'Progreso'],
  ['ajustes', 'Ajustes'],
];

function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);
  return now;
}

function Main() {
  const { state, ready, update } = useStore();
  const now = useNow();
  const [tab, setTab] = useState<Tab>('hoy');
  // Flujo: elegir → snack → ¿otro? → snack …
  type Flow = { kind: 'elegir'; slot: number; after?: SnackChoice } | { kind: 'snack'; slot: number; choice: SnackChoice } | null;
  const [flow, setFlow] = useState<Flow>(null);
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (ready) setupNotifications(state.settings.snoozeMinutes).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, state.settings.snoozeMinutes]);

  // Acciones desde la notificación.
  useEffect(() => {
    if (!ready || !response) return;
    const target = targetFromResponse(response);
    Notifications.clearLastNotificationResponseAsync().catch(() => {});
    if (!target) return;
    if (target.kind === 'habits') {
      setTab('habitos');
      return;
    }
    const { date, slot } = target.ref;
    if (response.actionIdentifier === ACTION_SNOOZE) {
      const at = Date.now() + state.settings.snoozeMinutes * 60_000;
      const hour = String(slotHours(state.settings)[slot] ?? '');
      update((st) => ({
        ...st,
        snoozes: [...st.snoozes.filter((x) => !(x.date === date && x.slot === slot)), { date, slot, at }],
        snoozeCount: { ...st.snoozeCount, [hour]: (st.snoozeCount[hour] ?? 0) + 1 },
      }));
      ToastAndroid.show(`Pospuesto ${state.settings.snoozeMinutes} min`, ToastAndroid.SHORT);
    } else if (response.actionIdentifier === ACTION_MIN) {
      setFlow({ kind: 'snack', slot, choice: 'minimo' });
    } else {
      setFlow({ kind: 'elegir', slot });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, response]);

  if (!ready) {
    return (
      <View style={[s.screen, { justifyContent: 'center' }]}>
        <ActivityIndicator color={C.accent} />
      </View>
    );
  }

  if (flow?.kind === 'elegir') {
    return <ElegirScreen now={now} after={flow.after} choose={(c) => setFlow({ kind: 'snack', slot: flow.slot, choice: c })} close={() => { setFlow(null); if (flow.after) setTab('semana'); }} />;
  }
  if (flow?.kind === 'snack') {
    return (
      <SnackScreen
        date={dayKey(now)}
        slot={flow.slot}
        choice={flow.choice}
        now={now}
        close={(saved) => setFlow(saved ? { kind: 'elegir', slot: flow.slot, after: flow.choice } : null)}
      />
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        {tab === 'hoy' && (
          <HoyScreen
            now={now}
            openElegir={() => setFlow({ kind: 'elegir', slot: currentSlot(state, now) })}
            openChoice={(c) => setFlow({ kind: 'snack', slot: currentSlot(state, now), choice: c })}
          />
        )}
        {tab === 'semana' && <SemanaScreen now={now} />}
        {tab === 'habitos' && <HabitosScreen now={now} />}
        {tab === 'progreso' && <ProgresoScreen now={now} />}
        {tab === 'ajustes' && <AjustesScreen now={now} />}
      </View>
      <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.card }}>
        {TABS.map(([id, label]) => (
          <Pressable key={id} onPress={() => setTab(id)} style={{ flex: 1, paddingVertical: 12, alignItems: 'center' }}>
            <Text style={{ fontSize: 13, color: tab === id ? C.accent : C.muted, fontWeight: tab === id ? '700' : '400' }}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
        <StoreProvider>
          <Main />
        </StoreProvider>
      </SafeAreaView>
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}
