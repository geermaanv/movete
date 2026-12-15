import { ScrollView, Text, View } from 'react-native';
import { BLOCK_LABEL, EXERCISES } from '../data/exercises';
import { addDays, dayKey, mondayOf } from '../logic/dates';
import {
  blockNeeds, completeWeeksStreak, dayComplete, effectiveTarget, doneOn, exerciseDays, habitStrength, isReentry, isTravel,
  missedYesterday, slotHours, snacksOn, weekSummary,
} from '../logic/plan';
import { mosaicHidden } from '../logic/experiments';
import type { SnackChoice } from './ElegirScreen';
import { useStore } from '../logic/store';
import { Button } from '../ui/Button';
import { DayRow, Strength } from '../ui/Grid';
import { s } from '../ui/theme';

export function HoyScreen({ openElegir, openChoice, now }: { openElegir: () => void; openChoice: (c: SnackChoice) => void; now: Date }) {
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
        {mosaicHidden(state, now) ? 'Mosaico oculto esta semana (experimento)' : `Semana: ${week.pieces}/7 piezas`} · {completeWeeksStreak(state, now)} semanas completas seguidas
      </Text>

      {travel ? (
        <View style={[s.card, { marginTop: 12 }]}><Text style={s.text}>✈️ Modo viaje: un snack mínimo por día.</Text></View>
      ) : isReentry(state, today) ? (
        <View style={[s.card, { marginTop: 12 }]}><Text style={s.text}>Día de reentrada: el objetivo de hoy está a la mitad. Volver es lo que cuenta.</Text></View>
      ) : missedYesterday(state, today) ? (
        <View style={[s.card, { marginTop: 12 }]}><Text style={s.text}>Ayer no hubo movimiento: hoy alcanza con el mínimo para no cortar dos días.</Text></View>
      ) : null}

      <View style={[s.row, { marginTop: 12 }]}>
        <Button title="¿Para qué estás?" primary onPress={openElegir} style={{ flex: 1 }} />
        <Button title="1 min" onPress={() => openChoice('minimo')} />
      </View>

      <Text style={s.h2}>Pendiente hoy</Text>
      {dayComplete(state, today) ? (
        <View style={s.card}><Text style={s.text}>Día completo.{mosaicHidden(state, now) ? '' : ' La pieza de hoy ya está destapada.'}</Text></View>
      ) : (
        blockNeeds(state, today)
          .filter((b) => b.pending > 0)
          .map((b) => (
            <View key={b.block} style={[s.card, s.between]}>
              <View style={{ flex: 1 }}>
                <Text style={s.text}>{BLOCK_LABEL[b.block]}</Text>
                <Text style={s.muted}>{Math.round((1 - b.pending) * 100)}% hecho</Text>
              </View>
              <Button title="Hacer" onPress={() => openChoice(b.block)} />
            </View>
          ))
      )}
      <Text style={[s.muted, { marginTop: 4 }]}>
        Avisos {hours[0]}:00 a {hours[hours.length - 1]}:00, cada {state.settings.intervalHours} h · hoy {snacksOn(state, today)} snacks
      </Text>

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
