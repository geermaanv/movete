import { Text, View } from 'react-native';
import { addDays, dayKey } from '../logic/dates';
import { C } from './theme';

/** Fila de días estilo Loop: ■ cumplido, · no. De izquierda (viejo) a derecha (hoy). */
export function DayRow({ days, now, count = 14, onToggle }: { days: Set<string>; now: Date; count?: number; onToggle?: (day: string) => void }) {
  const keys = Array.from({ length: count }, (_, i) => dayKey(addDays(now, i - count + 1)));
  return (
    <View style={{ flexDirection: 'row', gap: 3 }}>
      {keys.map((k) => {
        const on = days.has(k);
        const isToday = k === dayKey(now);
        return (
          <Text
            key={k}
            onPress={onToggle ? () => onToggle(k) : undefined}
            style={{
              width: 18,
              height: 18,
              borderRadius: 4,
              backgroundColor: on ? C.accent : C.line,
              borderWidth: isToday ? 1.5 : 0,
              borderColor: C.fg,
              overflow: 'hidden',
            }}
          />
        );
      })}
    </View>
  );
}

/** Barra de fuerza del hábito 0–100. */
export function Strength({ value }: { value: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 60, height: 6, backgroundColor: C.line, borderRadius: 3, overflow: 'hidden' }}>
        <View style={{ width: `${value}%`, height: '100%', backgroundColor: C.accent }} />
      </View>
      <Text style={{ fontSize: 12, color: C.muted, fontVariant: ['tabular-nums'] }}>{value}%</Text>
    </View>
  );
}
