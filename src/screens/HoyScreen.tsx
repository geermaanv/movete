import { ScrollView, Text, View } from 'react-native';
import { BLOCK_LABEL, EXERCISES } from '../data/exercises';
import { addDays, dayKey, mondayOf } from '../logic/dates';
import {
  blockForSlot, completeWeeksStreak, effectiveTarget, doneOn, exerciseDays, habitStrength, isReentry, isTravel,
  missedYesterday, slotHours, slotStatus, slotsFor, weekSummary,
} from '../logic/plan';
import { useStore } from '../logic/store';
import { Button } from '../ui/Button';
import { DayRow, Strength } from '../ui/Grid';
import { C, s } from '../ui/theme';

const STATUS_LABEL = { hecho: '✓ hecho', salteado: 'salteado', pospuesto: 'pospuesto', pendiente: 'pendiente', proximo: '' } as const;

export function HoyScreen({ openSnack, now }: { openSnack: (date: string, slot: number) => void; now: Date }) {
  const { state, update } = useStore();
  const today = dayKey(now);
  const week = weekSummary(state, mondayOf(now), now);
  const paused = (state.settings.pausedUntil ?? 0) > now.getTime();
  const travel = isTravel(state, today);
  const hours = slotHours(state.settings);
  const active = EXERCISES.filter((e) => state.exercises[e.id].enabled);

  const pause = (h: number) => update((st) => ({ ...st, settings: { ...st.settings, pausedUntil: now.getTime() + h * 3600_000 } }));
  const pauseUntilTomorrow = () => {
    const t = addDays(now, 1);
    t.setHours(0, 0, 0, 0);
    update((st) => ({ ...st, settings: { ...st.settings, pausedUntil: t.getTime() } }));
  };

  return (
    <ScrollView contentContainerStyle={s.scroll}>
      <Text style={s.h1}>Hoy</Text>
      <Text style={s.muted}>
        Semana: {week.pieces}/7 piezas · {completeWeeksStreak(state, now)} semanas completas seguidas
      </Text>

      {travel ? (
        <View style={[s.card, { marginTop: 12 }]}><Text style={s.text}>✈️ Modo viaje: un snack mínimo por día.</Text></View>
      ) : isReentry(state, today) ? (
        <View style={[s.card, { marginTop: 12 }]}><Text style={s.text}>Día de reentrada: el objetivo de hoy está a la mitad. Volver es lo que cuenta.</Text></View>
      ) : missedYesterday(state, today) ? (
        <View style={[s.card, { marginTop: 12 }]}><Text style={s.text}>Ayer no hubo movimiento: hoy alcanza con el mínimo para no cortar dos días.</Text></View>
      ) : null}

      <View style={[s.row, { marginTop: 12 }]}>
        <Button title="Snack mínimo" primary onPress={() => openSnack(today, -1)} style={{ flex: 1 }} />
      </View>

      <Text style={s.h2}>Snacks</Text>
      {slotsFor(state, today).map((slot) => {
        const st = slotStatus(state, today, slot, now);
        const block = blockForSlot(state, slot);
        const label = travel ? 'Mínimo' : block ? BLOCK_LABEL[block] : '—';
        return (
          <View key={slot} style={[s.card, s.between]}>
            <View style={{ flex: 1 }}>
              <Text style={s.text}>{hours[slot]}:00 · {label}</Text>
              {STATUS_LABEL[st] ? <Text style={[s.muted, st === 'hecho' && { color: C.accent }]}>{STATUS_LABEL[st]}</Text> : null}
            </View>
            {st !== 'hecho' && <Button title="Hacer" onPress={() => openSnack(today, slot)} />}
          </View>
        );
      })}

      <Text style={s.h2}>Ejercicios</Text>
      {active.map((e) => {
        const days = exerciseDays(state, e.id);
        const target = effectiveTarget(state, today, e.id);
        const done = doneOn(state, today, e.id);
        return (
          <View key={e.id} style={s.card}>
            <View style={s.between}>
              <Text style={[s.text, { flex: 1 }]}>{e.name}</Text>
              <Text style={s.muted}>{done}/{target} {e.unit === 'seg' ? 's' : ''}{e.perSide ? ' por lado' : ''}</Text>
            </View>
            <View style={[s.between, { marginTop: 8 }]}>
              <DayRow days={days} now={now} />
              <Strength value={habitStrength(days, now)} />
            </View>
          </View>
        );
      })}

      <Text style={s.h2}>Pausa</Text>
      {paused ? (
        <View style={[s.card, s.between]}>
          <Text style={s.text}>Silenciado hasta las {new Date(state.settings.pausedUntil!).toLocaleTimeString().slice(0, 5)}</Text>
          <Button title="Reanudar" onPress={() => update((st) => ({ ...st, settings: { ...st.settings, pausedUntil: undefined } }))} />
        </View>
      ) : (
        <View style={[s.row, { flexWrap: 'wrap' }]}>
          <Button title="En llamada 1 h" onPress={() => pause(1)} />
          <Button title="2 h" onPress={() => pause(2)} />
          <Button title="Hasta mañana" onPress={pauseUntilTomorrow} />
        </View>
      )}
    </ScrollView>
  );
}
