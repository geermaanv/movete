import { ScrollView, Switch, Text, View } from 'react-native';
import { EXERCISE_BY_ID } from '../data/exercises';
import { UNLOCK_ORDER, UNLOCK_WEEKS } from '../logic/plan';
import { addDays, dayKey, formatDay } from '../logic/dates';
import { activarAviso, avisoActivo } from '../logic/corazon';
import { activeOfKind } from '../logic/experiments';
import { logEvent } from '../logic/eventlog';
import { shareFile } from '../logic/export';
import { useStore } from '../logic/store';
import type { Settings } from '../logic/types';
import { Button } from '../ui/Button';
import { s } from '../ui/theme';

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
  const nextAuto = UNLOCK_ORDER.find((id) => !state.exercises[id]?.unlocked);
  const silenced = (st.pausedUntil ?? 0) > now.getTime();
  const untilMidnight = (days: number) => {
    const t = addDays(now, days);
    t.setHours(0, 0, 0, 0);
    return t.getTime();
  };

  return (
    <ScrollView contentContainerStyle={s.scroll}>
      <Text style={s.h1}>Ajustes</Text>

      <Text style={s.h2}>Aviso de la noche</Text>
      <View style={s.card}>
        <Stepper label="Hora" value={st.habitCheckHour} min={17} max={23} suffix=":00" onChange={(n) => set({ habitCheckHour: n })} />
        <Text style={s.muted}>Un solo aviso por día, y solo si quedan casillas sin marcar en el tablero.</Text>
        {silenced ? (
          <View style={[s.between, { marginTop: 10 }]}>
            <Text style={s.text}>Silenciado hasta el {formatDay(dayKey(new Date(st.pausedUntil!)))}</Text>
            <Button title="Reanudar" onPress={() => set({ pausedUntil: undefined })} />
          </View>
        ) : (
          <View style={[s.row, { flexWrap: 'wrap', marginTop: 10 }]}>
            <Text style={s.text}>Silenciar</Text>
            {[1, 3, 7].map((d) => (
              <Button key={d} title={d === 1 ? 'hoy' : `${d} días`} onPress={() => set({ pausedUntil: untilMidnight(d) })} />
            ))}
          </View>
        )}
        {weekly?.template === 'noche' && <Text style={[s.muted, { marginTop: 8 }]}>El experimento del Lab decide qué semanas no hay aviso.</Text>}
      </View>

      <Text style={s.h2}>Corazón del día</Text>
      <View style={s.card}>
        <View style={s.between}>
          <Text style={s.text}>Avisarme</Text>
          <Switch
            accessibilityLabel="Aviso del corazón"
            value={avisoActivo(state)}
            onValueChange={(v) => {
              update((x) => activarAviso(x, v, dayKey(new Date())));
              logEvent('config_cambiada', { campo: 'aviso_corazon', despues: v ? 'si' : 'no' });
            }}
            trackColor={{ false: '#d9d6cc', true: '#2f9e6b' }}
            thumbColor="#ffffff"
          />
        </View>
        <Text style={[s.muted, { marginTop: 8 }]}>Un aviso por día, a las 9:00, con el hábito del corazón. No sale si ya marcaste un hábito. Se apaga solo si no lo usás 7 días seguidos.</Text>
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
            <Text style={[s.muted, { marginBottom: 8 }]}>Objetivos al mínimo en el tablero: 5 sentadillas y 30 s de malasana.</Text>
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
        Se activan, desactivan y ajustan en Hábitos (sacando o poniendo el # adelante). Catálogo pendiente de revisión con tu cardiólogo.
      </Text>
      {nextAuto && (
        <Text style={[s.muted, { marginBottom: 8 }]}>
          Si no activás nada a mano, el próximo ({EXERCISE_BY_ID[nextAuto].short}) se suma solo después de {UNLOCK_WEEKS} semanas seguidas con 5 días o más.
        </Text>
      )}

      <Text style={s.h2}>Datos</Text>
      <Button title="Exportar estado (JSON)" onPress={() => shareFile('estado', 'json', JSON.stringify(state, null, 1)).catch(() => {})} />
      <Text style={[s.muted, { marginTop: 8 }]}>Los datos se guardan solo en este teléfono. El log completo y las tablas se exportan desde el Lab.</Text>
    </ScrollView>
  );
}
