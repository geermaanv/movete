import { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { BLOCK_LABEL, EXERCISE_BY_ID, Exercise } from '../data/exercises';
import { logEvent } from '../logic/eventlog';
import { chosenAmount, enabledExercises, isTravel, MINIMUM, newId } from '../logic/plan';
import type { SnackChoice } from './ElegirScreen';
import { useStore } from '../logic/store';
import type { Effort, SnackSource, Technique } from '../logic/types';
import { Button } from '../ui/Button';
import { C, s } from '../ui/theme';

function Timer({ seconds }: { seconds: number }) {
  const [endAt, setEndAt] = useState<number | null>(null);
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (endAt === null) return;
    const t = setInterval(() => {
      const l = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setLeft(l);
      if (l === 0) setEndAt(null);
    }, 250);
    return () => clearInterval(t);
  }, [endAt]);
  const shown = endAt === null && left === seconds ? seconds : left;
  return (
    <View style={[s.row, { marginTop: 8 }]}>
      <Text style={[s.big, { fontSize: 32 }]}>{shown}s</Text>
      {endAt === null ? (
        <Button title={left === 0 ? 'Otra vez' : 'Empezar'} primary onPress={() => { setLeft(seconds); setEndAt(Date.now() + seconds * 1000); }} />
      ) : (
        <Button title="Parar" onPress={() => { setEndAt(null); setLeft(seconds); }} />
      )}
    </View>
  );
}

function ExerciseCard({ ex, amount, setAmount }: { ex: Exercise; amount: number; setAmount: (n: number) => void }) {
  const step = ex.unit === 'seg' ? 5 : 1;
  return (
    <View style={s.card}>
      <Text style={[s.text, { fontWeight: '600', fontSize: 17 }]}>{ex.name}</Text>
      <Text style={[s.muted, { marginTop: 4 }]}>{ex.howTo}</Text>
      <View style={[s.row, { marginTop: 10 }]}>
        <Button title="−" onPress={() => setAmount(Math.max(0, amount - step))} />
        <Text style={[s.big, { minWidth: 80, textAlign: 'center' }]}>{amount}</Text>
        <Button title="+" onPress={() => setAmount(amount + step)} />
        <Text style={s.muted}>{ex.unit === 'seg' ? 'seg' : 'reps'}{ex.perSide ? ' por lado' : ''}</Text>
      </View>
      {ex.unit === 'seg' && <Timer key={amount} seconds={amount} />}
      <Text style={[s.muted, { marginTop: 10, color: C.accent }]}>🫁 {ex.breathing}</Text>
      {ex.technique.map((t) => (
        <Text key={t} style={s.muted}>• {t}</Text>
      ))}
    </View>
  );
}

function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: [T, string][]; value: T | null; onChange: (v: T) => void }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={[s.text, { marginBottom: 6 }]}>{label}</Text>
      <View style={[s.row, { flexWrap: 'wrap' }]}>
        {options.map(([v, l]) => (
          <Button key={v} title={l} selected={value === v} onPress={() => onChange(v)} />
        ))}
      </View>
    </View>
  );
}

export function SnackScreen({ date, slot, choice, source, context, close, now }: {
  date: string;
  slot: number;
  choice: SnackChoice;
  source: SnackSource;
  context?: string;
  close: (saved: boolean) => void;
  now: Date;
}) {
  const { state, update } = useStore();
  const minimal = choice === 'minimo' || isTravel(state, date);
  const block = choice !== 'minimo' && !minimal ? choice : null;
  const exercises = useMemo(
    () => (minimal ? Object.keys(MINIMUM).map((id) => EXERCISE_BY_ID[id]) : block ? enabledExercises(state, block) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [minimal, block],
  );
  const [amounts, setAmounts] = useState<Record<string, number>>(() =>
    Object.fromEntries(exercises.map((e) => [e.id, minimal ? MINIMUM[e.id] : chosenAmount(state, date, e.id, now)])),
  );
  const [canTalk, setCanTalk] = useState<'si' | 'no' | null>(null);
  const [technique, setTechnique] = useState<Technique | null>(null);
  const [effort, setEffort] = useState<Effort | null>(null);
  const complete = canTalk && technique && effort;
  const [startTs] = useState(() => Date.now());
  const planned = useRef(amounts);

  useEffect(() => {
    logEvent('snack_inicio', { slot, eleccion: choice, origen: source, contexto: context ?? null, planeado: planned.current });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const abandon = () => {
    logEvent('snack_abandonado', { slot, eleccion: choice, origen: source, duracionSeg: Math.round((Date.now() - startTs) / 1000) });
    close(false);
  };

  const save = () => {
    if (!complete) return;
    const id = newId();
    const end = Date.now();
    const sets = exercises.map((e) => ({ exerciseId: e.id, amount: amounts[e.id] ?? 0 }));
    logEvent('snack_fin', {
      id, slot, eleccion: choice, origen: source, contexto: context ?? null, planeado: planned.current, hecho: Object.fromEntries(sets.map((x) => [x.exerciseId, x.amount])),
      pudoHablar: canTalk === 'si', tecnica: technique, esfuerzo: effort, duracionSeg: Math.round((end - startTs) / 1000),
    });
    update((st) => ({
      ...st,
      logs: [
        ...st.logs,
        {
          id,
          ts: end,
          startTs,
          source,
          context,
          date,
          slot,
          block: minimal ? 'minimo' : block!,
          sets,
          canTalk: canTalk === 'si',
          technique,
          effort,
        },
      ],
      snoozes: st.snoozes.filter((x) => !(x.date === date && x.slot === slot)),
    }));
    close(true);
  };

  return (
    <ScrollView contentContainerStyle={s.scroll}>
      <View style={s.between}>
        <Text style={s.h1}>{minimal ? 'Snack mínimo' : block ? BLOCK_LABEL[block] : 'Snack'}</Text>
        <Button title="Cerrar" onPress={abandon} />
      </View>
      <Text style={s.muted}>Si tenés que aguantar el aire o pujar, es demasiado: bajá la cantidad.</Text>
      <View style={{ height: 12 }} />
      {exercises.map((e) => (
        <ExerciseCard key={e.id} ex={e} amount={amounts[e.id] ?? 0} setAmount={(n) => setAmounts((a) => ({ ...a, [e.id]: n }))} />
      ))}

      <Text style={s.h2}>¿Cómo fue?</Text>
      <Choice label="¿Pudiste hablar durante el ejercicio?" options={[['si', 'Sí'], ['no', 'No']]} value={canTalk} onChange={setCanTalk} />
      <Choice label="Técnica" options={[['limpia', 'Limpia'], ['regular', 'Regular']]} value={technique} onChange={setTechnique} />
      <Choice label="Esfuerzo" options={[['facil', 'Fácil'], ['justo', 'Justo'], ['costo', 'Costó']]} value={effort} onChange={setEffort} />
      {canTalk === 'no' && <Text style={[s.muted, { color: C.warn, marginBottom: 12 }]}>La próxima vez bajá el ritmo o la cantidad. Si se repite, consultalo con tu cardiólogo.</Text>}

      <Button title="Guardar" primary onPress={save} style={{ opacity: complete ? 1 : 0.4 }} />
    </ScrollView>
  );
}
