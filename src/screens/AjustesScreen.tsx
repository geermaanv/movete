import { ScrollView, Switch, Text, View } from 'react-native';
import { EXERCISES } from '../data/exercises';
import { addDays, dayKey, formatDay } from '../logic/dates';
import { activeOfKind } from '../logic/experiments';
import { shareFile } from '../logic/export';
import { slotHours } from '../logic/plan';
import { useStore } from '../logic/store';
import type { Settings } from '../logic/types';
import { Button } from '../ui/Button';
import { C, s } from '../ui/theme';

function Stepper({ label, value, min, max, onChange, suffix = '' }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void; suffix?: string }) {
  return (
    <View style={[s.between, { marginBottom: 10 }]}>
      <Text style={s.text}>{label}</Text>
      <View style={s.row}>
        <Button title="−" onPress={() => onChange(Math.max(min, value - 1))} />
        <Text style={[s.text, { minWidth: 44, textAlign: 'center' }]}>{value}{suffix}</Text>
        <Button title="+" onPress={() => onChange(Math.min(max, value + 1))} />
      </View>
    </View>
  );
}

export function AjustesScreen({ now }: { now: Date }) {
  const { state, update } = useStore();
  const st = state.settings;
  const set = (patch: Partial<Settings>) => update((x) => ({ ...x, settings: { ...x.settings, ...patch } }));
  const travel = !!st.travelUntil && st.travelUntil >= dayKey(now);
  const weekly = activeOfKind(state, 'semanal');
  const intervalLocked = weekly?.template === 'intervalo';

  return (
    <ScrollView contentContainerStyle={s.scroll}>
      <Text style={s.h1}>Ajustes</Text>

      <Text style={s.h2}>Horario</Text>
      <View style={s.card}>
        <Stepper label="Desde" value={st.startHour} min={5} max={st.endHour} suffix=":00" onChange={(n) => set({ startHour: n })} />
        <Stepper label="Hasta" value={st.endHour} min={st.startHour} max={23} suffix=":00" onChange={(n) => set({ endHour: n })} />
        {intervalLocked ? (
          <Text style={[s.muted, { marginBottom: 10 }]}>Intervalo: {st.intervalHours} h esta semana (lo fija el experimento de intervalo en el Lab).</Text>
        ) : (
          <Stepper label="Cada" value={st.intervalHours} min={1} max={6} suffix=" h" onChange={(n) => set({ intervalHours: n })} />
        )}
        <Stepper label="Posponer" value={st.snoozeMinutes} min={10} max={120} suffix=" min" onChange={(n) => set({ snoozeMinutes: n })} />
        <Stepper label="Aviso de hábitos" value={st.habitCheckHour} min={12} max={23} suffix=":00" onChange={(n) => set({ habitCheckHour: n })} />
        <Text style={s.muted}>Snacks a las {slotHours(st).map((h) => `${h}`).join(', ')}.</Text>
      </View>

      <Text style={s.h2}>Modo viaje</Text>
      <View style={s.card}>
        {travel ? (
          <View style={s.between}>
            <Text style={s.text}>Activo hasta el {formatDay(st.travelUntil!)}</Text>
            <Button title="Terminar" onPress={() => set({ travelUntil: undefined })} />
          </View>
        ) : (
          <>
            <Text style={[s.muted, { marginBottom: 8 }]}>Un solo snack mínimo por día (5 sentadillas + 30 s de malasana).</Text>
            <View style={[s.row, { flexWrap: 'wrap' }]}>
              {[2, 4, 7, 14].map((d) => (
                <Button key={d} title={`${d} días`} onPress={() => set({ travelUntil: dayKey(addDays(now, d - 1)) })} />
              ))}
            </View>
          </>
        )}
      </View>

      <Text style={s.h2}>Ejercicios</Text>
      <Text style={[s.muted, { marginBottom: 8 }]}>
        Catálogo pendiente de revisión con tu cardiólogo. Desactivá cualquier ejercicio que no te indique.
      </Text>
      {EXERCISES.map((e) => {
        const x = state.exercises[e.id];
        return (
          <View key={e.id} style={[s.card, s.between, !x.unlocked && { opacity: 0.5 }]}>
            <View style={{ flex: 1 }}>
              <Text style={s.text}>{e.name}</Text>
              <Text style={s.muted}>{x.unlocked ? `${x.dailyTarget} ${e.unit === 'seg' ? 's' : 'reps'}/día` : '🔒 bloqueado'}</Text>
            </View>
            {x.unlocked && (
              <Switch
                value={x.enabled}
                trackColor={{ true: C.accent }}
                onValueChange={(v) => update((a) => ({ ...a, exercises: { ...a.exercises, [e.id]: { ...a.exercises[e.id], enabled: v } } }))}
              />
            )}
          </View>
        );
      })}

      <Text style={s.h2}>Datos</Text>
      <Button title="Exportar estado (JSON)" onPress={() => shareFile('estado', 'json', JSON.stringify(state, null, 1)).catch(() => {})} />
      <Text style={[s.muted, { marginTop: 8 }]}>Los datos se guardan solo en este teléfono. El log completo y las tablas se exportan desde el Lab.</Text>
    </ScrollView>
  );
}
