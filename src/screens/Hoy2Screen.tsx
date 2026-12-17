/**
 * Hoy de la 2.0 (paso 2 del pedido): focos y extras, fondo y frase según el día.
 * Diseño: docs/prototipos/v2.0-estrellas. Reglas: docs/estrategia/definicion-de-hecho.md.
 * Un toque recorre hecho, salteado y sin marcar; mantener apretado abre el detalle.
 */
import type { ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { type BoardItem, boardItems, markOf, setMark, tileText } from '../logic/board';
import { COLOR_NIVEL, frase, type Habito } from '../logic/dia';
import { dayKey } from '../logic/dates';
import { dia2De, resumenDelDia, tomarFoto } from '../logic/estado2';
import { logEvent } from '../logic/eventlog';
import { useStore } from '../logic/store';
import type { AppState, Mark } from '../logic/types';

const HECHO = { bg: '#bfe3cf', border: '#6fb78f' };
const INK = '#1d1d1b';
const NEXT: Record<string, Mark> = { '': 'ok', ok: 'skip', skip: '' };

/** Nivel del día de hoy (para el fondo de toda la app mientras se está en Hoy). */
export function colorDeHoy(state: AppState, hoy: string) {
  return COLOR_NIVEL[resumenDelDia(state, dia2De(state, hoy), hoy).nivel];
}

function Tile({ item, mark, sub, grande, onPress, onLong }: { item: BoardItem; mark: Mark; sub: string; grande: boolean; onPress: () => void; onLong: () => void }) {
  const ok = mark === 'ok';
  const skip = mark === 'skip';
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLong}
      delayLongPress={500}
      accessibilityLabel={`${item.label}: ${ok ? 'hecho' : skip ? 'salteado' : 'sin marcar'}. Mantener apretado para ver el detalle`}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: grande ? 88 : 72,
        borderRadius: 12,
        borderWidth: skip ? 1.5 : 1,
        borderStyle: skip ? 'dashed' : 'solid',
        borderColor: ok ? HECHO.border : skip ? '#b9b6ab' : '#e3e1da',
        backgroundColor: ok ? HECHO.bg : skip ? '#ece9e1' : '#ffffff',
        padding: 8,
        justifyContent: 'space-between',
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <Text numberOfLines={2} style={{ fontSize: grande ? 15 : 12, fontWeight: '600', color: skip ? '#5f5e5a' : INK }}>
        {item.label}
      </Text>
      {!!sub && (
        <Text numberOfLines={1} style={{ fontSize: 12, color: skip ? '#5f5e5a' : INK, opacity: ok ? 1 : 0.85, fontVariant: ['tabular-nums'] }}>
          {sub}
        </Text>
      )}
    </Pressable>
  );
}

function Libre({ grande, onPress }: { grande: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel="Lugar libre"
      style={{ flex: 1, minHeight: grande ? 88 : 72, borderRadius: 12, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#b9b6ab', alignItems: 'center', justifyContent: 'center' }}
    >
      <Text style={{ fontSize: 24, fontWeight: '600', color: '#8c8a83' }}>+</Text>
    </Pressable>
  );
}

function Grilla<T>({ celdas, columnas, render }: { celdas: T[]; columnas: number; render: (c: T, i: number) => ReactNode }) {
  const filas: T[][] = [];
  for (let i = 0; i < celdas.length; i += columnas) filas.push(celdas.slice(i, i + columnas));
  return (
    <View style={{ gap: 8 }}>
      {filas.map((f, r) => (
        <View key={r} style={{ flexDirection: 'row', gap: 8 }}>
          {f.map(render)}
          {Array.from({ length: columnas - f.length }, (_, k) => (
            <View key={`v${k}`} style={{ flex: 1 }} />
          ))}
        </View>
      ))}
    </View>
  );
}

export function Hoy2Screen({ now, openDetail, openHabitos }: { now: Date; openDetail: (itemId: string) => void; openHabitos: () => void }) {
  const { state, update } = useStore();
  const hoy = dayKey(now);
  const e = dia2De(state, hoy);
  const items = new Map(boardItems({ ...state, order: undefined }).map((i) => [i.id, i]));
  const resumen = resumenDelDia(state, e, hoy);
  const color = COLOR_NIVEL[resumen.nivel];

  const celdas = (estado: 'foco' | 'extra', tope: number) => {
    const hs: (Habito | null)[] = e.habitos.filter((h) => h.estado === estado && items.has(h.id));
    while (hs.length < tope) hs.push(null);
    return hs;
  };

  const tocar = (it: BoardItem, actual: Mark) => {
    const a = NEXT[actual] ?? '';
    update((st) => {
      const n = setMark(st, it, hoy, a, new Date());
      return { ...n, dia2: tomarFoto(dia2De(n, hoy), hoy) };
    });
    logEvent('casilla_marcada', { item: it.id, dia: hoy, de: actual, a, desde: 'hoy2' });
  };

  const render = (grande: boolean) => function celda(h: Habito | null, i: number) {
    if (!h) return <Libre key={`l${i}`} grande={grande} onPress={openHabitos} />;
    const it = items.get(h.id)!;
    const m = markOf(state, it, hoy);
    return <Tile key={h.id} item={it} mark={m} sub={tileText(state, it, hoy)} grande={grande} onPress={() => tocar(it, m)} onLong={() => openDetail(it.id)} />;
  };

  return (
    <View style={{ flex: 1, backgroundColor: color.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 36 }}>
          <Text accessibilityRole="header" style={{ flex: 1, fontSize: 24, fontWeight: '700', color: color.fg }}>
            {frase(resumen.nivel, resumen.hechos)}
          </Text>
          <Pressable
            onPress={openHabitos}
            accessibilityLabel="Hábitos"
            style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.35)', alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ fontSize: 15, fontWeight: '700', color: color.fg }}>≡</Text>
          </Pressable>
        </View>
        <Grilla celdas={celdas('foco', 4)} columnas={2} render={render(true)} />
        <Grilla celdas={celdas('extra', 6)} columnas={3} render={render(false)} />
      </ScrollView>
    </View>
  );
}
