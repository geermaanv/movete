import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { dayKey, mondayOf, weekDays } from '../logic/dates';
import { allGreenDays, BoardItem, boardItems, boardRows, dayBoard, itemSub, NEXT_MARK, setMark } from '../logic/board';
import { logEvent } from '../logic/eventlog';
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
      {!!sub && <Text numberOfLines={1} style={{ fontSize: 12, color: look.fg, opacity: mark === 'ok' ? 1 : 0.75 }}>{sub}</Text>}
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
  const green30 = board.allGreen ? allGreenDays(state, today, 30) : 0;

  const cycle = (it: BoardItem, current: Mark) => {
    const next = NEXT_MARK[current];
    update((st) => setMark(st, it, today, next, new Date()));
    logEvent('casilla_marcada', { item: it.id, dia: today, de: current, a: next, desde: 'tablero' });
  };

  return (
    <ScrollView contentContainerStyle={s.scroll}>
      <View style={[s.between, { alignItems: 'flex-end' }]}>
        <Text style={s.h1}>Hoy</Text>
        <Text style={[s.text, { fontWeight: '700', fontVariant: ['tabular-nums'], color: board.allGreen ? TILE.ok.bg : C.fg, marginBottom: 4 }]}>
          {board.ok} de {board.counted}
        </Text>
      </View>
      {/* Barra: cuánto del tablero ya está en verde. */}
      <View style={{ height: 6, borderRadius: 3, backgroundColor: C.line, overflow: 'hidden', marginBottom: 12 }}>
        <View style={{ width: `${board.counted ? (board.ok / board.counted) * 100 : 0}%`, height: '100%', backgroundColor: TILE.ok.bg }} />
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
                sub={itemSub(state, it, today)}
                height={tileH}
                onPress={() => cycle(it, board.marks[i])}
                onLong={() => openDetail(it.id)}
              />
            );
          })}
        </View>
      ))}

      {board.allGreen ? (
        <View style={[s.card, { backgroundColor: TILE.ok.bg, borderColor: TILE.ok.bg, marginTop: 4 }]}>
          <Text style={[s.text, { color: '#fff', fontWeight: '700' }]}>Todo verde.</Text>
          <Text style={{ color: '#fff', marginTop: 2 }}>
            {green30 <= 1 ? 'Primer día todo verde de los últimos 30.' : `${green30} días todo verde en los últimos 30.`}
          </Text>
        </View>
      ) : board.closed ? (
        <View style={[s.card, { marginTop: 4 }]}>
          <Text style={[s.text, { fontWeight: '700' }]}>Día cerrado: {board.ok} en verde.</Text>
          <Text style={[s.muted, { marginTop: 2 }]}>Mañana el tablero arranca de cero.</Text>
        </View>
      ) : (
        <Text style={[s.muted, { marginTop: 2 }]}>Tocá: hecho, no, salteado, vacío. Mantené apretado para ver el detalle.</Text>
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
