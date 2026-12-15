import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { EXERCISE_BY_ID } from '../data/exercises';
import { addDaysKey, dayKey, formatDay, mondayOf, MONTH, parseDayKey, weekdayPlural } from '../logic/dates';
import { itemById, itemStats, itemSub, MARK_LABEL, markOf, setMark } from '../logic/board';
import { logEvent } from '../logic/eventlog';
import { useStore } from '../logic/store';
import type { Effort, Mark, SnackLog, Technique } from '../logic/types';
import { Button } from '../ui/Button';
import { C, s } from '../ui/theme';
import { ICON, TILE } from './HoyScreen';

const WEEKS = 18;
const STATES: Mark[] = ['ok', 'no', 'skip', ''];

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={{ fontSize: 24, fontWeight: '700', color: C.fg, fontVariant: ['tabular-nums'] }}>{value}</Text>
      <Text style={[s.muted, { textAlign: 'center' }]}>{label}</Text>
    </View>
  );
}

export function DetalleScreen({ itemId, now, close }: { itemId: string; now: Date; close: () => void }) {
  const { state, update } = useStore();
  const today = dayKey(now);
  const [day, setDay] = useState(today);
  const item = itemById(state, itemId);
  if (!item) {
    return (
      <View style={[s.screen, s.scroll]}>
        <Button title="‹ Hoy" onPress={close} />
      </View>
    );
  }
  const ex = item.kind === 'ejercicio' ? EXERCISE_BY_ID[item.refId] : null;
  const habit = item.kind === 'habito' ? state.habits.find((h) => h.id === item.refId) : null;
  const mark = markOf(state, item, day);
  const stats = itemStats(state, item, today);

  const choose = (m: Mark) => {
    update((st) => setMark(st, item, day, m, new Date()));
    logEvent('casilla_marcada', { item: item.id, dia: day, de: mark, a: m, desde: 'detalle' });
  };

  // Cómo te fue (solo ejercicios hechos): ajusta la progresión semanal.
  const dayLogs: SnackLog[] = ex ? state.logs.filter((l) => l.date === day && l.sets.some((x) => x.exerciseId === ex.id)) : [];
  const fb = dayLogs[dayLogs.length - 1];
  const setFeedback = (patch: Partial<Pick<SnackLog, 'canTalk' | 'technique' | 'effort'>>) => {
    if (!ex) return;
    update((st) => ({ ...st, logs: st.logs.map((l) => (l.date === day && l.sets.some((x) => x.exerciseId === ex.id) ? { ...l, ...patch } : l)) }));
    logEvent('casilla_marcada', { item: item.id, dia: day, ...patch, desde: 'detalle_como_fue' });
  };

  // Calendario: columnas = semanas (la última es la actual), filas = lunes a domingo.
  const lastMonday = dayKey(mondayOf(now));
  const cols = Array.from({ length: WEEKS }, (_, w) => addDaysKey(lastMonday, -7 * (WEEKS - 1 - w)));
  const progression = ex ? state.progression.filter((p) => p.exerciseId === ex.id).slice(0, 8) : [];

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.scroll}>
      <Pressable onPress={close} style={{ paddingVertical: 6, marginBottom: 4 }}>
        <Text style={{ color: C.accent, fontSize: 15 }}>‹ Hoy</Text>
      </Pressable>
      <Text style={s.h1}>{ex ? ex.name : item.label}</Text>
      <Text style={s.muted}>
        {ex ? `Objetivo: ${itemSub(state, item, today)}${ex.unit === 'reps' ? ' repeticiones' : ''}` : habit?.kind === 'evitar' ? 'Hábito de evitar: verde = lo evitaste' : 'Hábito'}
      </Text>

      <Text style={s.h2}>{day === today ? 'Hoy' : formatDay(day)}</Text>
      <View style={[s.row, { flexWrap: 'wrap' }]}>
        {STATES.map((m) => {
          const look = TILE[m];
          const on = mark === m;
          return (
            <Pressable
              key={m || 'vacio'}
              onPress={() => choose(m)}
              style={{
                paddingVertical: 10,
                paddingHorizontal: 14,
                borderRadius: 10,
                borderWidth: 1.5,
                borderStyle: look.dashed ? 'dashed' : 'solid',
                borderColor: on ? C.fg : look.border,
                backgroundColor: look.bg,
              }}
            >
              <Text style={{ color: look.fg, fontWeight: on ? '700' : '500' }}>
                {ICON[m] ? `${ICON[m]} ` : ''}{MARK_LABEL[m]}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {day !== today && <Text style={[s.muted, { marginTop: 6 }]} onPress={() => setDay(today)}>Volver a hoy</Text>}

      {ex && mark === 'ok' && fb && (
        <View style={[s.card, { marginTop: 10 }]}>
          <Text style={[s.muted, { marginBottom: 6 }]}>Opcional. Si costó o no pudiste hablar, el objetivo no sube.</Text>
          <View style={[s.row, { marginBottom: 6 }]}>
            <Text style={[s.text, { width: 90 }]}>Hablar</Text>
            <Button title="Pude" selected={fb.canTalk} onPress={() => setFeedback({ canTalk: true })} />
            <Button title="No pude" selected={!fb.canTalk} onPress={() => setFeedback({ canTalk: false })} />
          </View>
          <View style={[s.row, { marginBottom: 6 }]}>
            <Text style={[s.text, { width: 90 }]}>Técnica</Text>
            {(['limpia', 'regular'] as Technique[]).map((t) => (
              <Button key={t} title={t === 'limpia' ? 'Limpia' : 'Regular'} selected={fb.technique === t} onPress={() => setFeedback({ technique: t })} />
            ))}
          </View>
          <View style={s.row}>
            <Text style={[s.text, { width: 90 }]}>Esfuerzo</Text>
            {(['facil', 'justo', 'costo'] as Effort[]).map((e) => (
              <Button key={e} title={e === 'facil' ? 'Fácil' : e === 'justo' ? 'Justo' : 'Costó'} selected={fb.effort === e} onPress={() => setFeedback({ effort: e })} />
            ))}
          </View>
        </View>
      )}

      {ex && (
        <>
          <Text style={s.h2}>Cómo se hace</Text>
          <Text style={s.text} numberOfLines={3}>{ex.howTo}</Text>
          <Text style={s.h2}>Qué tener en cuenta</Text>
          <View style={s.card}>
            <Text style={s.text}>{ex.breathing}</Text>
            {ex.technique.map((t) => (
              <Text key={t} style={[s.text, { marginTop: 4 }]}>· {t}</Text>
            ))}
            <Text style={[s.muted, { marginTop: 8 }]}>Tenés que poder hablar todo el tiempo. Si no, pará.</Text>
          </View>
        </>
      )}

      {stats.bestWeekday && stats.bestWeekday.rate > stats.bestWeekday.overall + 0.05 && (
        <>
          <Text style={s.h2}>Dato tuyo</Text>
          <View style={s.card}>
            <Text style={s.text}>
              Los {weekdayPlural(stats.bestWeekday.day)} te sale el {Math.round(stats.bestWeekday.rate * 100)}% de las veces, contra {Math.round(stats.bestWeekday.overall * 100)}% en general (últimos 4 meses).
            </Text>
          </View>
        </>
      )}

      <Text style={s.h2}>Resumen</Text>
      <View style={[s.card, s.row]}>
        <Stat value={`${stats.score}%`} label="puntaje" />
        <Stat value={String(stats.last30)} label="últimos 30 días" />
        <Stat value={String(stats.total)} label="total" />
      </View>
      <Text style={s.muted}>Puntaje como en Loop: sube con cada día hecho y baja de a poco; un día salteado no lo mueve.</Text>

      <Text style={s.h2}>Calendario</Text>
      <View style={[s.card, { paddingHorizontal: 8 }]}>
        <View style={{ flexDirection: 'row', gap: 3, justifyContent: 'center' }}>
          {cols.map((monday, w) => {
            const md = parseDayKey(monday);
            const showMonth = w === 0 || md.getDate() <= 7;
            return (
              <View key={monday} style={{ gap: 3 }}>
                <Text style={{ fontSize: 9, color: C.muted, height: 12, width: 14 }} numberOfLines={1}>
                  {showMonth ? MONTH[md.getMonth()].slice(0, 3) : ''}
                </Text>
                {Array.from({ length: 7 }, (_, i) => {
                  const d = addDaysKey(monday, i);
                  const future = d > today;
                  const m = future ? '' : markOf(state, item, d);
                  const look = TILE[m];
                  return (
                    <Pressable
                      key={d}
                      disabled={future}
                      onPress={() => setDay(d)}
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: 3,
                        backgroundColor: future ? 'transparent' : look.bg,
                        borderWidth: d === day ? 1.5 : m === '' || m === 'skip' ? 1 : 0,
                        borderColor: d === day ? C.fg : '#d9d6cc',
                      }}
                    />
                  );
                })}
              </View>
            );
          })}
        </View>
      </View>
      <Text style={s.muted}>Tocá un día para corregirlo.</Text>

      {ex && progression.length > 0 && (
        <>
          <Text style={s.h2}>Progresión</Text>
          {progression.map((p) => (
            <View key={p.week + p.exerciseId} style={[s.card, s.between]}>
              <Text style={s.text}>{p.week}: {p.from} → {p.to}</Text>
              <Text style={[s.muted, { flex: 1, textAlign: 'right' }]}>{p.reason}</Text>
            </View>
          ))}
        </>
      )}
    </ScrollView>
  );
}
