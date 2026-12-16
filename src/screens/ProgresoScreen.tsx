import { ScrollView, Text, View } from 'react-native';
import { EXERCISES, EXERCISE_BY_ID } from '../data/exercises';
import { completeWeeksStreak, allWeeks, UNLOCK_ORDER, UNLOCK_WEEKS } from '../logic/plan';
import { dayKey, formatDay } from '../logic/dates';
import { useStore } from '../logic/store';
import { C, s } from '../ui/theme';

export function ProgresoScreen({ now }: { now: Date }) {
  const { state } = useStore();
  const weeks = allWeeks(state, now).filter((w) => w.monday < dayKey(now));
  const complete = weeks.filter((w) => w.complete).length;
  const nextUnlock = UNLOCK_ORDER.find((id) => !state.exercises[id].unlocked);
  const streak = completeWeeksStreak(state, now);

  return (
    <ScrollView contentContainerStyle={s.scroll}>
      <Text style={s.h1}>Progreso</Text>

      <View style={[s.row, { marginTop: 8 }]}>
        <View style={[s.card, { flex: 1 }]}>
          <Text style={s.big}>{streak}</Text>
          <Text style={s.muted}>semanas completas seguidas</Text>
        </View>
        <View style={[s.card, { flex: 1 }]}>
          <Text style={s.big}>{complete}</Text>
          <Text style={s.muted}>de {weeks.length} semanas con ≥5 días</Text>
        </View>
      </View>

      {nextUnlock && (
        <View style={s.card}>
          <Text style={s.text}>Próximo ejercicio: {EXERCISE_BY_ID[nextUnlock].name}</Text>
          <Text style={s.muted}>Se desbloquea con {UNLOCK_WEEKS} semanas completas seguidas.</Text>
        </View>
      )}

      <Text style={s.h2}>Objetivo diario</Text>
      {EXERCISES.filter((e) => state.exercises[e.id].unlocked).map((e) => (
        <View key={e.id} style={[s.card, s.between]}>
          <Text style={[s.text, { flex: 1 }]}>{e.name}</Text>
          <Text style={[s.text, { fontWeight: '600' }]}>
            {state.exercises[e.id].dailyTarget} {e.unit === 'seg' ? 's' : 'reps'}{e.perSide ? '/lado' : ''}
          </Text>
        </View>
      ))}

      <Text style={s.h2}>Cambios semanales</Text>
      {state.progression.length === 0 && <Text style={s.muted}>Todavía no hubo cambios. Se evalúa cada lunes.</Text>}
      {state.progression.slice(0, 30).map((p, i) => (
        <View key={i} style={s.card}>
          <Text style={s.text}>
            {EXERCISE_BY_ID[p.exerciseId]?.name ?? state.habits.find((h) => `h:${h.id}` === p.exerciseId)?.name ?? p.exerciseId}: {p.from} → <Text style={{ color: p.to > p.from ? C.accent : C.warn }}>{p.to}</Text>
          </Text>
          <Text style={s.muted}>{p.week} · {p.reason}</Text>
        </View>
      ))}

      {state.unlockLog.length > 0 && <Text style={s.h2}>Desbloqueos</Text>}
      {state.unlockLog.map((u) => (
        <Text key={u.exerciseId} style={s.muted}>{formatDay(u.date)} · {EXERCISE_BY_ID[u.exerciseId]?.name}</Text>
      ))}
    </ScrollView>
  );
}
