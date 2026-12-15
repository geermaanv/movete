import { ScrollView, Text, View } from 'react-native';
import { BLOCK_LABEL, Block, EXERCISE_BY_ID } from '../data/exercises';
import { dayKey, mondayOf } from '../logic/dates';
import { blockNeeds, chosenAmount, dayComplete, isTravel, weekSummary, WEEK_GOAL } from '../logic/plan';
import { useStore } from '../logic/store';
import { Button } from '../ui/Button';
import { C, s } from '../ui/theme';

export type SnackChoice = Block | 'minimo';

/**
 * "¿Para qué estás?": opciones ordenadas por lo que más falta hoy.
 * Con `after` es la pantalla "¿Otro?" que aparece al terminar un snack.
 */
export function ElegirScreen({ now, after, choose, close }: { now: Date; after?: SnackChoice; choose: (c: SnackChoice) => void; close: () => void }) {
  const { state } = useStore();
  const today = dayKey(now);
  const travel = isTravel(state, today);
  const needs = blockNeeds(state, today).filter((b) => b.pending > 0);
  const complete = dayComplete(state, today);
  const week = weekSummary(state, mondayOf(now), now);

  const describe = (block: Block) =>
    needs
      .find((b) => b.block === block)!
      .items.filter((it) => it.remaining > 0)
      .map((it) => {
        const ex = EXERCISE_BY_ID[it.exerciseId];
        const n = chosenAmount(state, today, it.exerciseId, now);
        return `${ex.name}: ${n}${ex.unit === 'seg' ? ' s' : ''}`;
      })
      .join(' · ');

  if (after && (complete || travel)) {
    return (
      <ScrollView contentContainerStyle={s.scroll}>
        <Text style={s.h1}>{travel ? 'Listo por hoy' : 'Día completo'}</Text>
        <Text style={[s.text, { marginTop: 8 }]}>
          Pieza del día destapada. Semana: {week.pieces}/7{week.complete ? ' · descubrimiento de la semana revelado' : ` · faltan ${Math.max(0, WEEK_GOAL - week.pieces)} para el de la semana`}.
        </Text>
        <Button title="Ver mi semana" primary onPress={close} style={{ marginTop: 20 }} />
      </ScrollView>
    );
  }

  const next = after ? needs.filter((b) => b.block !== after)[0] ?? needs[0] : undefined;

  return (
    <ScrollView contentContainerStyle={s.scroll}>
      <View style={s.between}>
        <Text style={s.h1}>{after ? '¿Otro?' : '¿Para qué estás?'}</Text>
        <Button title={after ? 'Listo por ahora' : 'Ahora no'} onPress={close} />
      </View>

      {after && next ? (
        <View style={[s.card, { marginTop: 12, borderColor: C.accent, borderWidth: 2 }]}>
          <Text style={s.muted}>Lo que más te falta</Text>
          <Text style={[s.text, { fontWeight: '700', fontSize: 18, marginTop: 2 }]}>{BLOCK_LABEL[next.block]}</Text>
          <Text style={s.muted}>{describe(next.block)}</Text>
          <Button title="Sí, dale" primary onPress={() => choose(next.block)} style={{ marginTop: 10 }} />
        </View>
      ) : null}

      <Text style={s.h2}>{after ? 'U otra cosa' : 'Ordenado por lo que más te falta hoy'}</Text>
      <View style={[s.card, s.between]}>
        <View style={{ flex: 1 }}>
          <Text style={s.text}>Solo 1 minuto</Text>
          <Text style={s.muted}>5 sentadillas y 30 s de malasana</Text>
        </View>
        <Button title="1 min" onPress={() => choose('minimo')} />
      </View>
      {!travel &&
        needs
          .filter((b) => !(after && next && b.block === next.block))
          .map((b) => (
            <View key={b.block} style={[s.card, s.between]}>
              <View style={{ flex: 1 }}>
                <Text style={s.text}>{BLOCK_LABEL[b.block]}</Text>
                <Text style={s.muted}>{describe(b.block)}</Text>
              </View>
              <Button title="Hacer" primary onPress={() => choose(b.block)} />
            </View>
          ))}
      {!travel && needs.length === 0 && <Text style={s.muted}>Hoy ya completaste todo. Si querés más, el mínimo siempre suma a la semana.</Text>}
    </ScrollView>
  );
}
