import { useEffect } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { dayKey, mondayOf, weekDays } from '../logic/dates';
import { BoardItem, boardItems, boardRows, dayBoard, NEXT_MARK, setMark, tileText } from '../logic/board';
import { logEvent } from '../logic/eventlog';
import { counterLook, dayTarget, hoyCards, leftText, type MotivCard, nextHitos, reveal } from '../logic/motivacion';
import { useStore } from '../logic/store';
import type { Mark } from '../logic/types';
import { C, s } from '../ui/theme';

export const TILE: Record<Mark, { bg: string; border: string; fg: string; dashed?: boolean }> = {
  '': { bg: '#ffffff', border: '#d9d6cc', fg: C.fg },
  ok: { bg: '#2f9e6b', border: '#2f9e6b', fg: '#ffffff' },
  no: { bg: '#ece9e1', border: '#ece9e1', fg: '#8a3b2c' },
  skip: { bg: '#f6f5f1', border: '#c9c6bc', fg: C.muted, dashed: true },
};
export const ICON: Record<Mark, string> = { '': '', ok: '✓', no: '✕', skip: '–' };
const WD = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

function Tile({ item, mark, sub, height, onPress, onLong }: { item: BoardItem; mark: Mark; sub: string; height: number; onPress: () => void; onLong: () => void }) {
  const look = TILE[mark];
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLong}
      delayLongPress={450}
      style={({ pressed }) => ({
        flex: 1,
        height,
        borderRadius: 12,
        borderWidth: 1.5,
        borderStyle: look.dashed ? 'dashed' : 'solid',
        borderColor: look.border,
        backgroundColor: look.bg,
        padding: 8,
        justifyContent: 'space-between',
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Text numberOfLines={2} style={{ flex: 1, fontSize: 14, fontWeight: '600', color: look.fg, textDecorationLine: mark === 'skip' ? 'line-through' : 'none' }}>
          {item.label}
        </Text>
        <Text style={{ fontSize: 16, fontWeight: '700', color: look.fg, marginLeft: 4 }}>{ICON[mark]}</Text>
      </View>
      {!!sub && (
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={{ fontSize: 12, fontVariant: ['tabular-nums'], color: look.fg, opacity: mark === 'ok' ? 1 : 0.8 }}>
          {sub}
        </Text>
      )}
    </Pressable>
  );
}

/** Tablero chico de un día, para la tira de la semana. */
function MiniBoard({ marks, label, isToday, future }: { marks: Mark[]; label: string; isToday: boolean; future: boolean }) {
  const rows = boardRows(marks.length);
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <View style={{ gap: 2, padding: 3, borderRadius: 5, borderWidth: isToday ? 1.5 : 0, borderColor: C.fg }}>
        {Array.from({ length: rows }, (_, r) => (
          <View key={r} style={{ flexDirection: 'row', gap: 2 }}>
            {[0, 1, 2].map((c) => {
              const m = marks[r * 3 + c];
              const look = m === undefined ? null : TILE[m];
              return (
                <View
                  key={c}
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: 2,
                    backgroundColor: !look ? 'transparent' : future ? '#ffffff' : look.bg,
                    borderWidth: look && (m === '' || m === 'skip' || future) ? 1 : 0,
                    borderColor: '#d9d6cc',
                  }}
                />
              );
            })}
          </View>
        ))}
      </View>
      <Text style={[s.muted, { fontSize: 11, marginTop: 2, fontWeight: isToday ? '700' : '400' }]}>{label}</Text>
    </View>
  );
}

export function CardView({ c }: { c: MotivCard }) {
  const border = c.bg === '#ffffff' ? C.line : c.bg;
  const sub = c.fg === '#ffffff' ? 'rgba(255,255,255,0.85)' : C.muted;
  return (
    <View style={[s.card, { backgroundColor: c.bg, borderColor: border, marginTop: 4 }]}>
      <Text style={{ color: sub, fontSize: 13, fontWeight: '600' }}>{c.kicker}</Text>
      {!!c.mine && <Text style={{ color: c.fg, fontSize: 15, fontWeight: '700', marginTop: 4 }}>{c.mine}</Text>}
      <Text style={{ color: c.fg, fontSize: 15, lineHeight: 21, marginTop: 4 }}>{c.fact}</Text>
      <Text style={{ color: sub, fontSize: 11, marginTop: 6 }}>{c.src}</Text>
    </View>
  );
}

export function HoyScreen({ now, openDetail }: { now: Date; openDetail: (itemId: string) => void }) {
  const { state, update } = useStore();
  const { height: winH } = useWindowDimensions();
  const today = dayKey(now);
  const items = boardItems(state);
  const board = dayBoard(state, today, items);
  const rows = boardRows(items.length);
  // Alto de casilla según filas, para que el tablero entre en pantalla.
  const tileH = Math.max(72, Math.min(112, Math.floor((winH * 0.56) / rows) - 8));
  const week = weekDays(mondayOf(now));
  const target = dayTarget(state, today, board, items);
  const counter = counterLook(board, target);
  const cards = hoyCards(state, today);
  const next = nextHitos(state, 4);

  // Al llegar a la meta (o a todo verde) queda guardado qué se destapó hoy.
  useEffect(() => {
    update((st) => reveal(st, today));
  }, [state, today, update]);

  const cycle = (it: BoardItem, current: Mark) => {
    const next = NEXT_MARK[current];
    update((st) => setMark(st, it, today, next, new Date()));
    logEvent('casilla_marcada', { item: it.id, dia: today, de: current, a: next, desde: 'tablero' });
  };

  return (
    <ScrollView contentContainerStyle={s.scroll}>
      <View style={[s.between, { alignItems: 'center', marginBottom: 12 }]}>
        <Text style={s.h1}>Hoy</Text>
        <View
          accessibilityLabel={`${board.ok} de ${board.counted} en verde${state.reveals?.[today]?.dato ? ', dato del día destapado' : ''}`}
          style={{ backgroundColor: counter.bg, borderRadius: 999, paddingVertical: 4, paddingHorizontal: 12 }}
        >
          <Text style={{ fontSize: 15, fontWeight: '700', color: counter.fg, fontVariant: ['tabular-nums'] }}>{counter.text}</Text>
        </View>
      </View>

      {Array.from({ length: rows }, (_, r) => (
        <View key={r} style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
          {[0, 1, 2].map((c) => {
            const i = r * 3 + c;
            const it = items[i];
            if (!it) return <View key={c} style={{ flex: 1 }} />;
            return (
              <Tile
                key={it.id}
                item={it}
                mark={board.marks[i]}
                sub={tileText(state, it, today)}
                height={tileH}
                onPress={() => cycle(it, board.marks[i])}
                onLong={() => openDetail(it.id)}
              />
            );
          })}
        </View>
      ))}

      {cards.map((c) => (
        <CardView key={c.kind + c.kicker} c={c} />
      ))}
      {board.closed && !board.allGreen && (
        <View style={[s.card, { marginTop: 4 }]}>
          <Text style={[s.text, { fontWeight: '700' }]}>Día cerrado: {board.ok} en verde.</Text>
          <Text style={[s.muted, { marginTop: 2 }]}>Mañana el tablero arranca de cero.</Text>
        </View>
      )}

      {next.length > 0 && (
        <>
          <Text style={s.h2}>Próximos hitos</Text>
          <View style={[s.card, { paddingVertical: 4 }]}>
            {next.map((n, i) => (
              <View key={n.itemId} style={[s.between, { paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderTopColor: C.line, gap: 8 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[s.text, { fontWeight: '600' }]}>{n.label} · día {n.day}</Text>
                  <Text style={s.muted}>{n.teaser}</Text>
                </View>
                <Text style={{ color: '#2f7d5b', fontWeight: '600' }}>{leftText(n.left)}</Text>
              </View>
            ))}
          </View>
        </>
      )}

      <Text style={s.h2}>Esta semana</Text>
      <View style={{ flexDirection: 'row' }}>
        {week.map((d, i) => (
          <MiniBoard key={d} marks={dayBoard(state, d, items).marks} label={WD[i]} isToday={d === today} future={d > today} />
        ))}
      </View>
      <Text style={[s.muted, { marginTop: 10 }]}>Aviso a las {state.settings.habitCheckHour}:00, solo si quedan casillas sin marcar.</Text>
    </ScrollView>
  );
}
