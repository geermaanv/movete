import * as Notifications from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';
import { type ReactNode, useEffect, useState } from 'react';
import { ActivityIndicator, AppState as RNAppState, BackHandler, Pressable, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { setupNotifications, targetFromResponse } from './src/logic/notifications';
import { EVENING_SLOT, eveningTime } from './src/logic/decisions';
import { dayKey } from './src/logic/dates';
import { logEvent, reconcilePlan } from './src/logic/eventlog';
import { applyExperimentWeek } from './src/logic/experiments';
import { applyWeekly } from './src/logic/plan';
import { LabScreen } from './src/screens/LabScreen';
import { StoreProvider, useStore } from './src/logic/store';
import { AjustesScreen } from './src/screens/AjustesScreen';
import { DetalleScreen } from './src/screens/DetalleScreen';
import { HabitosScreen } from './src/screens/HabitosScreen';
import { colorDeHoy, Hoy2Screen } from './src/screens/Hoy2Screen';
import { ProgresoScreen } from './src/screens/ProgresoScreen';
import { SemanaScreen } from './src/screens/SemanaScreen';
import { C, s } from './src/ui/theme';

type Tab = 'hoy' | 'semana' | 'habitos' | 'progreso' | 'lab' | 'ajustes';
const TABS: [Tab, string][] = [
  ['hoy', 'Hoy'],
  ['semana', 'Semana'],
  ['habitos', 'Hábitos'],
  ['progreso', 'Progreso'],
  ['lab', 'Lab'],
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
  // Detalle de una casilla del tablero (mantener apretado).
  const [detail, setDetail] = useState<string | null>(null);
  const response = Notifications.useLastNotificationResponse();
  const today = dayKey(now);

  useEffect(() => {
    if (!ready) return;
    setupNotifications()
      .then((granted) => logEvent('sistema', { permisoAvisos: granted }))
      .catch(() => {});
  }, [ready]);

  // Apertura y cierre de la app; al volver, pasar al log los avisos que ya pasaron.
  useEffect(() => {
    reconcilePlan();
    logEvent('app_abierta', { inicio: true });
    const sub = RNAppState.addEventListener('change', (st) => {
      if (st === 'active') {
        reconcilePlan();
        logEvent('app_abierta', {});
      } else if (st === 'background') logEvent('app_cerrada', {});
    });
    return () => sub.remove();
  }, []);

  // Cambio de día con la app abierta: progresión semanal y semana del experimento.
  useEffect(() => {
    if (!ready) return;
    const d = new Date();
    reconcilePlan(d);
    update((st) => applyExperimentWeek(applyWeekly(st, d), d));
  }, [ready, today, update]);

  useEffect(() => {
    if (!ready) return;
    if (detail) logEvent('detalle_visto', { item: detail });
    else logEvent('pantalla', { pantalla: tab });
  }, [ready, tab, detail]);

  // Tocar el aviso de la noche abre el tablero.
  useEffect(() => {
    if (!ready || !response) return;
    const target = targetFromResponse(response);
    Notifications.clearLastNotificationResponseAsync().catch(() => {});
    if (!target) return;
    const prevista = eveningTime(state, target.date ?? today).getTime();
    logEvent('aviso_respuesta', {
      date: target.date ?? today,
      slot: EVENING_SLOT,
      accion: 'abrir',
      demoraSeg: Math.round((Date.now() - prevista) / 1000),
      entregadaTs: response.notification.date,
      demoraDesdeEntregaSeg: Math.round((Date.now() - response.notification.date) / 1000),
    });
    setDetail(null);
    setTab('hoy');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, response]);

  // Botón atrás de Android: del detalle vuelve al tablero.
  useEffect(() => {
    if (!detail) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setDetail(null);
      return true;
    });
    return () => sub.remove();
  }, [detail]);

  if (!ready) {
    return (
      <Marco>
        <View style={[s.screen, { justifyContent: 'center' }]}>
          <ActivityIndicator color={C.accent} />
        </View>
      </Marco>
    );
  }

  if (detail)
    return (
      <Marco>
        <DetalleScreen itemId={detail} now={now} close={() => setDetail(null)} />
      </Marco>
    );

  // En Hoy el fondo de toda la pantalla es el color del día (también detrás de la barra de estado).
  const fondo = tab === 'hoy' ? colorDeHoy(state, today) : undefined;
  return (
    <Marco fondo={fondo}>
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        {tab === 'hoy' && <Hoy2Screen now={now} openDetail={setDetail} openHabitos={() => setTab('habitos')} />}
        {tab === 'semana' && <SemanaScreen now={now} />}
        {tab === 'habitos' && <HabitosScreen now={now} />}
        {tab === 'progreso' && <ProgresoScreen now={now} />}
        {tab === 'lab' && <LabScreen now={now} />}
        {tab === 'ajustes' && <AjustesScreen now={now} />}
      </View>
      {tab !== 'hoy' && <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.card }}>
        {TABS.map(([id, label]) => (
          <Pressable key={id} onPress={() => setTab(id)} style={{ flex: 1, paddingVertical: 12, alignItems: 'center' }}>
            <Text style={{ fontSize: 12, color: tab === id ? C.accent : C.muted, fontWeight: tab === id ? '700' : '400' }}>{label}</Text>
          </Pressable>
        ))}
      </View>}
    </View>
    </Marco>
  );
}

function Marco({ children, fondo }: { children: ReactNode; fondo?: { bg: string; fg: string } }) {
  return (
    <SafeAreaView style={[s.screen, fondo && { backgroundColor: fondo.bg }]} edges={['top', 'bottom']}>
      <StatusBar style={fondo && fondo.fg === '#ffffff' ? 'light' : 'dark'} />
      {children}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <Main />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
