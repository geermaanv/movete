import { useEffect } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { LOOP_HISTORY } from '../data/loopHistory';
import { WEEKDAY_SHORT, dayKey, formatDay, mondayOf } from '../logic/dates';
import { computeDiscoveries, weekDiscoveries } from '../logic/discoveries';
import { logEvent } from '../logic/eventlog';
import { mosaicHidden } from '../logic/experiments';
import { allWeeks, WEEK_GOAL, weekSummary } from '../logic/plan';
import { useStore } from '../logic/store';
import { Tile } from '../ui/Mosaic';
import { C, s } from '../ui/theme';

const loopDays = new Set([...LOOP_HISTORY.sentadilla, ...LOOP_HISTORY.malasana]);

export function SemanaScreen({ now }: { now: Date }) {
  const { state } = useStore();
  const week = weekSummary(state, mondayOf(now), now);
  const all = computeDiscoveries(state, now);
  const { pieces, weekly } = weekDiscoveries(all, week.monday);
  const gallery = allWeeks(state, now).filter((w) => w.monday < week.monday).reverse();
  const logsOn = (d: string) => state.logs.filter((l) => l.date === d);
  const hidden = mosaicHidden(state, now);
  const open = week.days.map((_, i) => week.fulfilled[i] || week.recovered[i]);
  const openIds = pieces.filter((_, i) => open[i]).map((d) => d.id);

  useEffect(() => {
    logEvent('semana_vista', { oculto: hidden, piezas: week.pieces, completa: week.complete, abiertas: openIds, semanal: week.complete ? weekly?.id ?? null : null });
    // Una vez por visita a la pantalla.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (hidden) {
    return (
      <ScrollView contentContainerStyle={s.scroll}>
        <Text style={s.h1}>Tu semana</Text>
        <View style={[s.card, { marginTop: 12 }]}>
          <Text style={s.text}>Esta semana el mosaico está oculto: es parte del experimento “¿El mosaico suma?”.</Text>
          <Text style={[s.muted, { marginTop: 6 }]}>El domingo se revela entero, con todo lo que hayas hecho. Los snacks cuentan igual.</Text>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={s.scroll}>
      <Text style={s.h1}>Tu semana</Text>
      <Text style={s.muted}>
        Cada día con al menos un snack destapa una pieza. Con {WEEK_GOAL} de 7 se revela el descubrimiento de la semana.
        Un día con 3 o más snacks recupera una pieza perdida.
      </Text>

      <View style={[s.row, { marginTop: 16, justifyContent: 'space-between' }]}>
        {week.days.map((d, i) => (
          <View key={d} style={{ alignItems: 'center', gap: 4 }}>
            <Tile logs={logsOn(d)} fromLoop={loopDays.has(d)} revealed={week.fulfilled[i] || week.recovered[i]} recovered={week.recovered[i]} />
            <Text style={[s.muted, d === dayKey(now) && { color: C.fg, fontWeight: '700' }]}>{WEEKDAY_SHORT[i]}</Text>
          </View>
        ))}
      </View>

      <Text style={s.h2}>Descubrimientos</Text>
      {week.days.map((d, i) => {
        const disc = pieces[i];
        if (!disc) return null;
        const open = week.fulfilled[i] || week.recovered[i];
        return (
          <View key={d} style={[s.card, !open && { opacity: 0.6 }]}>
            <Text style={s.muted}>{WEEKDAY_SHORT[i]} · {formatDay(d)}{week.recovered[i] ? ' · recuperada' : ''}</Text>
            {open ? (
              <>
                <Text style={[s.text, { fontWeight: '600', marginTop: 2 }]}>{disc.title}</Text>
                <Text style={s.text}>{disc.text}</Text>
              </>
            ) : (
              <Text style={s.text}>🔒 {disc.teaser}</Text>
            )}
          </View>
        );
      })}

      {weekly && (
        <View style={[s.card, { borderColor: week.complete ? C.accent : C.line, borderWidth: 2 }]}>
          <Text style={s.muted}>Descubrimiento de la semana · {week.pieces}/{WEEK_GOAL}</Text>
          {week.complete ? (
            <>
              <Text style={[s.text, { fontWeight: '700', marginTop: 2 }]}>{weekly.title}</Text>
              <Text style={s.text}>{weekly.text}</Text>
            </>
          ) : (
            <Text style={s.text}>🔒 {weekly.teaser}</Text>
          )}
        </View>
      )}

      <Text style={s.h2}>Galería</Text>
      {gallery.length === 0 && <Text style={s.muted}>Todavía no hay semanas cerradas.</Text>}
      {gallery.map((w) => (
        <View key={w.monday} style={[s.between, { marginBottom: 8 }]}>
          <Text style={[s.muted, { width: 72 }]}>{formatDay(w.monday).slice(0, -5)}</Text>
          <View style={[s.row, { gap: 3 }]}>
            {w.days.map((d, i) => (
              <Tile key={d} size={26} logs={logsOn(d)} fromLoop={loopDays.has(d)} revealed={w.fulfilled[i] || w.recovered[i]} recovered={w.recovered[i]} />
            ))}
          </View>
          <Text style={[s.muted, { width: 24, textAlign: 'right' }, w.complete && { color: C.accent }]}>{w.complete ? '★' : `${w.pieces}`}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
