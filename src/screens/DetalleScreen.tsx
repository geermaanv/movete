import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { EXERCISE_BY_ID } from '../data/exercises';
import { ANCHORS, SOST_ANCLA } from '../data/motivacion';
import { addDaysKey, dayKey, formatDay, mondayOf, MONTH, parseDayKey } from '../logic/dates';
import { boardTarget, itemById, itemStats, itemSub, MARK_LABEL, markOf, setMark } from '../logic/board';
import { detailMetrics, leftText, nextHitoOf, shortDate, tipFor } from '../logic/motivacion';
import { evaluateExercise, incrementOf, isTravel, minimumOf } from '../logic/plan';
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
      <Text style={{ fontSize: 20, fontWeight: '700', color: C.fg, fontVariant: ['tabular-nums'] }}>{value}</Text>
      <Text style={[s.muted, { textAlign: 'center' }]}>{label}</Text>
    </View>
  );
}

function H2({ children }: { children: string }) {
  return <Text style={s.h2}>{children}</Text>;
}

export function DetalleScreen({ itemId, now, close }: { itemId: string; now: Date; close: () => void }) {
  const { state, update } = useStore();
  const today = dayKey(now);
  const [day, setDay] = useState(today);
  const [own, setOwn] = useState('');
  const item = itemById(state, itemId);
  if (!item) {
    return (
      <View style={[s.screen, s.scroll]}>
        <Button title="‹ Hoy" onPress={close} />
      </View>
    );
  }
  const ex = item.kind === 'ejercicio' ? EXERCISE_BY_ID[item.refId] : null;
  const habit = item.kind === 'habito' ? state.habits.find((h) => h.id === item.refId) : undefined;
  const group = ex ? (state.exercises[ex.id]?.group ?? 'físico') : habit?.group;
  const how = ex ? (state.exercises[ex.id]?.how || ex.howTo) : habit?.how;
  const mark = markOf(state, item, day);
  const stats = itemStats(state, item, today);
  const met = detailMetrics(state, item, today);
  const anchor = state.anchors?.[item.id];
  const setAnchor = (a: string | null) => {
    const v = a?.trim();
    update((st) => {
      const anchors = { ...(st.anchors ?? {}) };
      if (v) anchors[item.id] = v;
      else delete anchors[item.id];
      return { ...st, anchors };
    });
  };
  const tip = tipFor(state, item, today, markOf(state, item, today));
  const nh = nextHitoOf(state, item);
  const maxDays = Math.max(1, ...met.months.map((x) => x.days));
  const maxRun = met.runs[0]?.n ?? 1;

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
  const progression = state.progression.filter((p) => p.exerciseId === (ex ? ex.id : item.id)).slice(0, 8);
  const unitTxt = ex ? (ex.unit === 'seg' ? ' s' : '') + (ex.perSide ? ' por lado' : '') + ' en el día' : '';
  const curTarget = ex ? (state.exercises[ex.id]?.dailyTarget ?? ex.initialDailyTarget) : 0;
  const forecast = ex ? evaluateExercise(state.logs, ex.id, curTarget, mondayOf(now), incrementOf(state, ex.id)) : null;

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.scroll}>
      <Pressable onPress={close} style={{ paddingVertical: 6, marginBottom: 4 }}>
        <Text style={{ color: C.accent, fontSize: 15 }}>‹ Hoy</Text>
      </Pressable>
      <Text style={s.h1}>{ex ? ex.name : item.label}</Text>
      <Text style={s.muted}>
        {ex ? `Objetivo: ${itemSub(state, item, today)}${ex.unit === 'reps' ? ' repeticiones' : ''}` : itemSub(state, item, today) ? `Objetivo: ${itemSub(state, item, today)}` : 'Sí/no: verde = cumplí lo que dice el nombre'}
        {group ? ` · ${group}` : ''}
        {anchor ? ` · lo hacés ${anchor}` : ''}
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
          <Text style={s.text}>{how}</Text>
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

      {!ex && !!how && (
        <>
          <Text style={s.h2}>Cómo se hace</Text>
          <Text style={s.text}>{how}</Text>
        </>
      )}

      {ex && forecast && (
        <>
          <H2>Progresión</H2>
          <View style={s.card}>
            <View style={s.between}>
              <Text style={s.text}>Objetivo de hoy</Text>
              <Text style={[s.text, { fontWeight: '600' }]}>{boardTarget(state, today, ex.id)}{unitTxt}</Text>
            </View>
            <View style={[s.between, { marginTop: 6 }]}>
              <Text style={s.text}>Semana que viene, si sigue así</Text>
              <Text style={[s.text, { fontWeight: '600' }]}>{forecast.to}{unitTxt}</Text>
            </View>
            {minimumOf(state, ex.id) !== undefined && (
              <View style={[s.between, { marginTop: 6 }]}>
                <Text style={s.text}>Mínimo en viaje{isTravel(state, today) ? ' (hoy)' : ''}</Text>
                <Text style={[s.text, { fontWeight: '600' }]}>{minimumOf(state, ex.id)}{unitTxt}</Text>
              </View>
            )}
            <Text style={[s.muted, { marginTop: 8 }]}>Esta semana: {forecast.reason}. Sube solo si pudiste hablar todo el tiempo y la técnica fue limpia.</Text>
            {progression.map((p) => (
              <View key={p.week + p.exerciseId} style={[s.between, { marginTop: 6 }]}>
                <Text style={s.text}>{p.week}: {p.from} → {p.to}</Text>
                <Text style={[s.muted, { flex: 1, textAlign: 'right' }]}>{p.reason}</Text>
              </View>
            ))}
          </View>
        </>
      )}

      {habit?.unit && !!habit.inc && (
        <>
          <H2>Progresión</H2>
          <View style={s.card}>
            <Text style={s.text}>Sube +{habit.inc} {habit.unit} por semana si la cumpliste al menos 4 días.</Text>
            {progression.map((p) => (
              <View key={p.week} style={[s.between, { marginTop: 6 }]}>
                <Text style={s.text}>{p.week}: {p.from} → {p.to}</Text>
                <Text style={s.muted}>{p.reason}</Text>
              </View>
            ))}
          </View>
        </>
      )}

      <H2>Resumen</H2>
      <View style={[s.card, s.row]}>
        <Stat value={`${stats.score}%`} label="puntaje" />
        <Stat value={`${met.vsMonth > 0 ? '+' : ''}${met.vsMonth}%`} label="vs. hace un mes" />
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

      {stats.total > 0 && (
        <>
          <H2>Puntaje por mes</H2>
          <View style={[s.card, { flexDirection: 'row', height: 130, paddingHorizontal: 6 }]} accessibilityLabel="Puntaje de los últimos 12 meses">
            {met.months.map((mo) => (
              <View key={mo.label} style={{ flex: 1, alignItems: 'center' }}>
                <View style={{ flex: 1, width: '100%' }}>
                  <View style={{ position: 'absolute', left: 0, right: 0, bottom: (mo.score / 100) * 80, alignItems: 'center' }}>
                    <Text style={{ fontSize: 10, color: C.muted }}>{mo.score}</Text>
                    <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: C.accent }} />
                  </View>
                </View>
                <Text style={{ fontSize: 11, color: C.muted }}>{mo.label.slice(0, 1).toUpperCase()}</Text>
              </View>
            ))}
          </View>

          <H2>Días por mes</H2>
          <View style={[s.card, { flexDirection: 'row', alignItems: 'flex-end', height: 150, gap: 4, paddingHorizontal: 8 }]}>
            {met.months.map((mo) => (
              <View key={mo.label} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
                <Text style={{ fontSize: 11, color: C.accent, fontWeight: '600' }}>{mo.days || ''}</Text>
                <View style={{ width: '100%', height: Math.round((90 * mo.days) / maxDays), backgroundColor: C.accent, borderTopLeftRadius: 3, borderTopRightRadius: 3 }} />
                <Text style={{ fontSize: 11, color: C.muted }}>{mo.label.slice(0, 1).toUpperCase()}</Text>
              </View>
            ))}
          </View>

          <H2>Por día de la semana</H2>
          <View style={s.card}>
            {met.weekdays.map((w) => (
              <View key={w.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 5 }}>
                <Text style={[s.muted, { width: 34 }]}>{w.label}</Text>
                <View style={{ flex: 1, height: 10, borderRadius: 5, backgroundColor: '#eeece6', overflow: 'hidden' }}>
                  <View style={{ width: `${Math.round(w.rate * 100)}%`, height: '100%', backgroundColor: C.accent }} />
                </View>
                <Text style={[s.text, { width: 40, textAlign: 'right', fontSize: 12 }]}>{Math.round(w.rate * 100)}%</Text>
              </View>
            ))}
            {!!met.weekdayText && <Text style={[s.text, { marginTop: 4, fontSize: 13 }]}>{met.weekdayText}</Text>}
          </View>

          <H2>Tramos más largos</H2>
          <View style={s.card}>
            {met.runs.map((r) => (
              <View key={r.from} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <Text style={[s.muted, { width: 82 }]}>{shortDate(r.from)}</Text>
                <View style={{ flex: 1 }}>
                  <View style={{ width: `${Math.max(22, Math.round((100 * r.n) / maxRun))}%`, backgroundColor: '#d9d6cc', borderRadius: 4, paddingVertical: 3, paddingHorizontal: 6 }}>
                    <Text style={{ fontSize: 12, fontWeight: '600', color: C.fg }}>{r.n} días</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </>
      )}

      <H2>Lo hago después de…</H2>
      <View style={s.card}>
        <View style={[s.row, { flexWrap: 'wrap' }]}>
          {[...ANCHORS, ...(anchor && !ANCHORS.includes(anchor) ? [anchor] : []), 'ninguno'].map((a) => {
            const on = (anchor ?? 'ninguno') === a;
            return (
              <Pressable
                key={a}
                onPress={() => setAnchor(a === 'ninguno' ? null : a)}
                style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: on ? C.fg : '#d9d6cc', backgroundColor: on ? C.fg : '#ffffff' }}
              >
                <Text style={{ color: on ? '#ffffff' : C.fg, fontSize: 13 }}>{a.charAt(0).toUpperCase() + a.slice(1)}</Text>
              </Pressable>
            );
          })}
        </View>
        <TextInput
          value={own}
          onChangeText={setOwn}
          onSubmitEditing={() => {
            if (own.trim()) setAnchor(own);
            setOwn('');
          }}
          placeholder="Escribí el tuyo (p. ej. después de lavarme los dientes)"
          placeholderTextColor={C.muted}
          returnKeyType="done"
          style={{ borderWidth: 1, borderColor: C.line, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, marginTop: 10, color: C.fg }}
        />
        <Text style={[s.text, { marginTop: 10, fontSize: 13 }]}>{SOST_ANCLA.fact}</Text>
        <Text style={[s.muted, { fontSize: 11, marginTop: 4 }]}>Fuente: {SOST_ANCLA.src}</Text>
      </View>

      <H2>{tip.kicker}</H2>
      <View style={s.card}>
        <Text style={s.text}>{tip.fact}</Text>
        <Text style={[s.muted, { fontSize: 11, marginTop: 6 }]}>Fuente: {tip.src}</Text>
      </View>

      {nh && (
        <>
          <H2>Próximo hito</H2>
          <View style={s.card}>
            <Text style={s.text}>Día {nh.day} ({nh.teaser}): {leftText(nh.left)}.</Text>
          </View>
        </>
      )}
    </ScrollView>
  );
}
