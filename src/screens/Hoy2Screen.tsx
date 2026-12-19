/**
 * Hoy de la 2.0 (pasos 2 y 4 del pedido): focos y extras, fondo y frase según el día, tarjetas de arriba solo
 * cuando corresponden, calendario del mes (se elige un día para verlo o corregirlo) y estadísticas del mes y del año.
 * Diseño: docs/prototipos/v2.0-estrellas. Reglas: docs/estrategia/definicion-de-hecho.md.
 * Un toque recorre hecho, salteado y sin marcar (en un día pasado solo hecho y sin marcar); mantener apretado abre el detalle.
 */
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { type BoardItem, boardItems, markOf, setMark, tileText } from '../logic/board';
import { COLOR_NIVEL, frase, type Habito, type Nivel } from '../logic/dia';
import { dayKey, MONTH, WEEKDAY } from '../logic/dates';
import { contestarRepaso, dia2De, hayRepasoDelMes, preguntasSoltar, responder, resumenDelDia, tomarFoto } from '../logic/estado2';
import { type ComparativoMes, celdasMes, comparativoMes, estadisticas12Meses, estadisticasMes, ultimos12Meses } from '../logic/estadisticas2';
import { ajustesDe } from '../logic/ajustes2';
import { logEvent } from '../logic/eventlog';
import { corazonDelDia, textoTarjeta } from '../logic/corazon';
import { DURACION_MS, type Festejo as FestejoTipo, festejoDelDia, piezas } from '../logic/festejos';
import { useStore } from '../logic/store';
import { formatoValor, guardarValor, quitarValor, ultimoAntes, valorDe } from '../logic/valores2';
import type { AppState, Mark } from '../logic/types';

const HECHO = { bg: '#bfe3cf', border: '#6fb78f' };
const INK = '#1d1d1b';
// Hoy: sin marcar, hecho, no, salteado. En un día pasado no hay salteado.
const NEXT_HOY: Record<string, Mark> = { '': 'ok', ok: 'no', no: 'skip', skip: '' };
const NEXT_PASADO: Record<string, Mark> = { '': 'ok', ok: 'no', no: '', skip: '' };
const MESES_CAP = MONTH.map((m) => m[0].toUpperCase() + m.slice(1));
const DIAS_CAP = WEEKDAY.map((m) => m[0].toUpperCase() + m.slice(1));
const PRIMER_MES = { anio: 2026, mes: 0 };

/** Color del día de hoy (para el fondo de toda la app mientras se está en Hoy). */
export function colorDeHoy(state: AppState, hoy: string) {
  return COLOR_NIVEL[resumenDelDia(state, dia2De(state, hoy), hoy).nivel];
}

function fechaLarga(k: string): string {
  const d = new Date(Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10)));
  return `${DIAS_CAP[d.getUTCDay()]} ${d.getUTCDate()} de ${MONTH[d.getUTCMonth()]}`;
}

const VERDE = '#2f9e6b';
const VERDE_OSCURO = '#1f7a50';

/** Corazón de la tarjeta: círculo verde con latido mientras el hábito no se hizo; al hacerlo salta y queda en verde oscuro. */
function Corazon({ estado, grande }: { estado: 'activo' | 'hecho'; grande: boolean }) {
  const [latido] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (estado === 'hecho') {
      latido.setValue(0.2);
      Animated.spring(latido, { toValue: 1, useNativeDriver: true }).start();
      return;
    }
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(latido, { toValue: 1.18, duration: 300, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(latido, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(latido, { toValue: 1.12, duration: 250, useNativeDriver: true }),
        Animated.timing(latido, { toValue: 1, duration: 250, useNativeDriver: true }),
        Animated.delay(900),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [estado, latido]);
  const d = grande ? 26 : 22;
  return (
    <Animated.View
      accessibilityLabel="Corazón de hoy"
      style={{ width: d, height: d, borderRadius: d / 2, backgroundColor: estado === 'hecho' ? VERDE_OSCURO : VERDE, alignItems: 'center', justifyContent: 'center', transform: [{ scale: latido }] }}
    >
      <Text style={{ color: '#ffffff', fontSize: grande ? 15 : 12, lineHeight: grande ? 18 : 15, includeFontPadding: false }}>♥</Text>
    </Animated.View>
  );
}

/** Halo verde que respira alrededor de la tarjeta con corazón. */
function Halo() {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const anim = Animated.loop(Animated.timing(v, { toValue: 1, duration: 2600, easing: Easing.out(Easing.quad), useNativeDriver: true }));
    anim.start();
    return () => anim.stop();
  }, [v]);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 12, borderWidth: 3, borderColor: VERDE,
        opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0] }),
        transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) }],
      }}
    />
  );
}

function Tile({ item, mark, sub, corazon, grande, onPress, onLong }: { item: BoardItem; mark: Mark; sub: string; corazon: 'activo' | 'hecho' | null; grande: boolean; onPress: () => void; onLong: () => void }) {
  const ok = mark === 'ok';
  const skip = mark === 'skip';
  const no = mark === 'no';
  // Alegría: el check "salta" un instante al marcar (una vez por marca).
  const [escala] = useState(() => new Animated.Value(1));
  const antes = useRef(mark);
  const [destello] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (mark === 'ok' && antes.current !== 'ok') {
      destello.setValue(1);
      Animated.timing(destello, { toValue: 0, duration: 700, useNativeDriver: true }).start();
    }
    if (mark === 'ok' && antes.current !== 'ok')
      Animated.sequence([
        Animated.timing(escala, { toValue: 1.06, duration: 120, useNativeDriver: true }),
        Animated.spring(escala, { toValue: 1, useNativeDriver: true }),
      ]).start();
    antes.current = mark;
  }, [mark, escala, destello]);
  return (
    <Animated.View style={{ flex: 1, flexBasis: 0, minWidth: 0, transform: [{ scale: escala }] }}>
      {corazon === 'activo' && !ok && <Halo />}
      <Animated.View
        pointerEvents="none"
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 12, borderWidth: 3, borderColor: '#ffffff', opacity: destello, transform: [{ scale: destello.interpolate({ inputRange: [0, 1], outputRange: [1.1, 1] }) }] }}
      />
      <Pressable
        onPress={onPress}
        onLongPress={onLong}
        delayLongPress={500}
        accessibilityLabel={`${item.label}: ${ok ? 'hecho' : no ? 'no' : skip ? 'salteado' : 'sin marcar'}${corazon ? ', con el corazón de hoy' : ''}. Mantener apretado para ver el detalle`}
        style={({ pressed }) => ({
          flex: 1,
          flexBasis: 0,
          minWidth: 0,
          minHeight: grande ? 88 : 72,
          borderRadius: 12,
          borderWidth: skip ? 1.5 : corazon === 'activo' && !ok ? 2 : 1,
          borderStyle: skip ? 'dashed' : 'solid',
          borderColor: ok ? HECHO.border : corazon === 'activo' ? VERDE : skip ? '#b9b6ab' : no ? '#c9c6bb' : '#e3e1da',
          backgroundColor: ok ? HECHO.bg : skip || no ? '#ece9e1' : '#ffffff',
          padding: 8,
          justifyContent: 'space-between',
          opacity: pressed ? 0.85 : 1,
        })}
      >
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 4 }}>
          {corazon && <Corazon estado={corazon} grande={grande} />}
          <Text numberOfLines={2} style={{ flex: 1, fontSize: grande ? 15 : 12, fontWeight: '600', color: skip || no ? '#5f5e5a' : INK }}>
            {item.label}
          </Text>
          {(ok || no || skip) && (
            <Text style={{ fontSize: grande ? 22 : 16, lineHeight: grande ? 22 : 16, fontWeight: '700', color: no ? '#c2412c' : skip ? '#5f5e5a' : INK }}>{ok ? '✓' : no ? '✕' : '–'}</Text>
          )}
        </View>
        {!!sub && (
          <Text numberOfLines={1} style={{ fontSize: 12, color: skip ? '#5f5e5a' : INK, opacity: ok ? 1 : 0.85, fontVariant: ['tabular-nums'] }}>
            {sub}
          </Text>
        )}
      </Pressable>
    </Animated.View>
  );
}

/** Tarjeta de dato: más baja que un extra, nombre arriba y valor abajo. No suma puntos. */
function TileDato({ item, hecho, valor, onPress, onLong }: { item: BoardItem; hecho: boolean; valor: string; onPress: () => void; onLong: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLong}
      delayLongPress={500}
      accessibilityLabel={`${item.label}: ${valor || 'sin valor'}. Mantener apretado para ver el detalle`}
      style={({ pressed }) => ({
        flex: 1,
        flexBasis: 0,
        minWidth: 0,
        height: 48,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: hecho ? HECHO.border : '#e3e1da',
        backgroundColor: hecho ? HECHO.bg : '#ffffff',
        paddingVertical: 6,
        paddingHorizontal: 10,
        justifyContent: 'space-between',
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <Text numberOfLines={1} style={{ fontSize: 12, fontWeight: '600', lineHeight: 15, color: INK }}>{item.label}</Text>
      <Text numberOfLines={1} style={{ fontSize: 12, lineHeight: 15, color: INK, opacity: hecho ? 1 : 0.85, fontVariant: ['tabular-nums'] }}>{valor}</Text>
    </Pressable>
  );
}

function Libre({ grande, onPress }: { grande: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel="Lugar libre"
      style={{ flex: 1, flexBasis: 0, minWidth: 0, minHeight: grande ? 88 : 72, borderRadius: 12, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#b9b6ab', alignItems: 'center', justifyContent: 'center' }}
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
            <View key={`v${k}`} style={{ flex: 1, flexBasis: 0, minWidth: 0 }} />
          ))}
        </View>
      ))}
    </View>
  );
}

/** Festejo: una sola animación (0 a 1) mueve todas las piezas, cada una con su retraso y duración. Se muestra al subir de nivel hoy. */
function Festejo({ tipo, nivel }: { tipo: FestejoTipo; nivel: Nivel }) {
  const { width, height } = useWindowDimensions();
  const [ps] = useState(() => piezas(tipo, nivel === 4, width, height));
  const [anim] = useState(() => new Animated.Value(0));
  const [fin, setFin] = useState(false);
  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: DURACION_MS, easing: Easing.linear, useNativeDriver: true }).start(() => setFin(true));
  }, [anim]);
  if (fin) return null;
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' }}>
      {ps.map((p, i) => {
        const a = Math.min(p.d, 0.999), z = Math.min(1, p.d + p.dur), e = Math.max(a + 0.0001, z);
        const op = anim.interpolate({ inputRange: [0, a, Math.min(e, a + p.dur * 0.1 + 0.0001), Math.max(a + 0.0002, e - p.dur * 0.15), e, 1].reduce<number[]>((r, v) => [...r, Math.max(v, r[r.length - 1] ?? 0)], []), outputRange: [0, 0, p.op, p.op, 0, 0] });
        const f = (de: number, a2: number) => anim.interpolate({ inputRange: [0, a, e, 1], outputRange: [de, de, a2, a2] });
        const trans: object[] = p.k === 'estela' ? [{ rotate: `${p.rot}deg` }, { translateX: f(0, p.dx) }] : [{ translateX: f(0, p.dx) }, { translateY: f(0, p.dy) }, { rotate: p.rot ? anim.interpolate({ inputRange: [0, a, e, 1], outputRange: ['0deg', '0deg', `${p.rot}deg`, `${p.rot}deg`] }) : '0deg' }];
        if (p.esc0 !== 1) trans.push({ scale: f(p.esc0, 1) });
        if (p.k === 'moneda') trans.push({ scaleX: anim.interpolate({ inputRange: [0, a, a + (e - a) * 0.25, a + (e - a) * 0.5, a + (e - a) * 0.75, e, 1].reduce<number[]>((r, v) => [...r, Math.max(v, r[r.length - 1] ?? 0)], []), outputRange: [1, 1, 0.15, 1, 0.15, 1, 1] }) });
        const base = { position: 'absolute' as const, left: p.x, top: p.y, opacity: op, transform: trans };
        if (p.k === 'txt')
          return <Animated.Text key={i} style={{ ...base, fontSize: p.fs, lineHeight: (p.fs ?? 20) * 1.2, color: p.color, textShadowColor: 'rgba(29,29,27,.7)', textShadowRadius: 2, textShadowOffset: { width: 0, height: 1 } }}>{p.txt}</Animated.Text>;
        if (p.k === 'estela')
          return (
            <Animated.View key={i} style={{ ...base, width: p.w, height: p.h, flexDirection: 'row' }}>
              {[0.1, 0.25, 0.4, 0.6, 0.8, 1].map((o, j) => <View key={j} style={{ flex: 1, backgroundColor: j === 5 ? '#fff3b0' : p.color, opacity: o, borderRadius: j === 5 ? 5 : 0 }} />)}
            </Animated.View>
          );
        return (
          <Animated.View
            key={i}
            style={{
              ...base, width: p.w, height: p.h, backgroundColor: p.color, alignItems: 'center', justifyContent: 'center',
              borderRadius: p.k === 'circ' || p.k === 'moneda' ? p.w / 2 : p.k === 'rect' ? 2 : 0,
              borderWidth: p.borde ? (p.k === 'moneda' ? 3 : p.halo ? 2 : 1.5) : 0, borderColor: p.borde,
              ...(p.halo ? { elevation: 6, shadowColor: '#ffe14d' } : null),
            }}
          >
            {p.k === 'moneda' && <Text style={{ color: '#8a6508', fontSize: 17, fontWeight: '800', lineHeight: 22 }}>$</Text>}
          </Animated.View>
        );
      })}
    </View>
  );
}

function Tarjeta({ children }: { children: ReactNode }) {
  return <View style={{ backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e3e1da', borderRadius: 14, padding: 16, gap: 16 }}>{children}</View>;
}

function Boton({ texto, onPress, lleno }: { texto: string; onPress: () => void; lleno?: boolean }) {
  return (
    <Pressable onPress={onPress} style={{ flex: 1, padding: 10, borderRadius: 10, borderWidth: 1, borderColor: lleno ? INK : '#d9d6cc', backgroundColor: lleno ? INK : '#ffffff', alignItems: 'center' }}>
      <Text style={{ fontSize: 15, fontWeight: '600', color: lleno ? '#ffffff' : INK }}>{texto}</Text>
    </Pressable>
  );
}

/** Últimos 12 meses: columnas por mes (eje horizontal = meses) con el valor general (%) escrito arriba de cada una. */
function Barras({ meses }: { meses: { anio: number; mes: number; pct: number }[] }) {
  const max = Math.max(1, ...meses.map((m) => m.pct));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 2, height: 132 }} accessibilityLabel={`Valor general por mes: ${meses.map((m) => `${MESES_CAP[m.mes]} ${m.pct}%`).join(', ')}`}>
      {meses.map((m, i) => (
        <View key={i} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
          <Text numberOfLines={1} style={{ fontSize: 12, color: INK, fontWeight: '600', fontVariant: ['tabular-nums'] }}>{m.pct}</Text>
          <View style={{ width: '70%', height: Math.max(2, (m.pct / max) * 84), borderRadius: 4, backgroundColor: i === meses.length - 1 ? '#2f9e6b' : '#6fb78f' }} />
          <Text style={{ fontSize: 12, color: '#8c8a83', marginTop: 4 }}>{MESES_CAP[m.mes][0]}</Text>
        </View>
      ))}
    </View>
  );
}

function Cuatro({ s, c, anterior }: { s: ReturnType<typeof estadisticasMes>; c: ComparativoMes; anterior: string }) {
  const celdas = [
    { v: `${s.valorGeneral}%`, k: 'valor general: promedio de los hábitos' },
    { v: c.vsAnterior === null ? '-' : `${c.vsAnterior > 0 ? '+' : ''}${c.vsAnterior}%`, k: `valor general contra ${anterior}` },
    { v: s.masConstante?.nombre ?? '-', k: s.masConstante ? `el más constante: ${s.masConstante.pct}%` : 'el más constante' },
    { v: c.masCrecio?.nombre ?? '-', k: c.masCrecio ? `el que más creció: +${c.masCrecio.delta}%` : 'el que más creció' },
  ];
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
      {celdas.map((c) => (
        <View key={c.k} style={{ width: '46%' }}>
          <Text style={{ fontSize: 15, fontWeight: '700', color: INK }}>{c.v}</Text>
          <Text style={{ fontSize: 12, color: '#5f5e5a' }}>{c.k}</Text>
        </View>
      ))}
    </View>
  );
}

export type Destino = 'habitos' | 'lab' | 'ajustes';

export function Hoy2Screen({ now, openDetail, abrir }: { now: Date; openDetail: (itemId: string) => void; abrir: (d: Destino) => void }) {
  const openHabitos = () => abrir('habitos');
  const { state, update } = useStore();
  const hoy = dayKey(now);
  const [sel, setSel] = useState(hoy);
  const [mOff, setMOff] = useState(0);
  const [eligiendo, setEligiendo] = useState<string | null>(null);
  const [disparo, setDisparo] = useState(0);
  const [menu, setMenu] = useState(false);
  const [entrada, setEntrada] = useState<{ id: string; v: number; dia: string } | null>(null);
  // Si cambia el día con la app abierta, vuelve a hoy.
  const ultimoHoy = useRef(hoy);
  useEffect(() => {
    if (ultimoHoy.current !== hoy) {
      ultimoHoy.current = hoy;
      setSel(hoy);
      setMOff(0);
    }
  }, [hoy]);

  const e = dia2De(state, hoy);
  const esHoy = sel === hoy;
  const items = new Map(boardItems({ ...state, order: undefined }).map((i) => [i.id, i]));
  const resumen = resumenDelDia(state, e, sel);
  const color = COLOR_NIVEL[resumen.nivel];
  const resumenHoy = esHoy ? resumen : resumenDelDia(state, e, hoy);

  // Festejo solo al subir a verde o celeste en el día de hoy; cambia cada día (src/logic/festejos.ts).
  const festejo = festejoDelDia(hoy);
  const nivelAntes = useRef(resumenHoy.nivel);
  useEffect(() => {
    if (esHoy && resumenHoy.nivel >= 3 && resumenHoy.nivel > nivelAntes.current) setDisparo((d) => d + 1);
    nivelAntes.current = resumenHoy.nivel;
  }, [resumenHoy.nivel, esHoy]);

  const corazon = esHoy ? corazonDelDia(state, dia2De(state, hoy), hoy) : null;
  const celdas = (estado: 'foco' | 'extra', tope: number) => {
    const hs: (Habito | null)[] = e.habitos.filter((h) => h.estado === estado && items.has(h.id));
    // El hábito con corazón va primero de su grupo.
    const i = hs.findIndex((h) => h?.id === corazon?.id);
    if (i > 0) hs.unshift(...hs.splice(i, 1));
    while (hs.length < tope) hs.push(null);
    return hs;
  };

  const tocar = (it: BoardItem, actual: Mark) => {
    const a = (esHoy ? NEXT_HOY : NEXT_PASADO)[actual] ?? '';
    update((st) => {
      const n = setMark(st, it, sel, a, new Date());
      return { ...n, dia2: tomarFoto(dia2De(n, hoy), sel) };
    });
    logEvent('casilla_marcada', { item: it.id, dia: sel, de: actual, a, desde: esHoy ? 'hoy2' : 'hoy2_pasado' });
  };

  const render = (grande: boolean) =>
    function celda(h: Habito | null, i: number) {
      if (!h) return <Libre key={`l${i}`} grande={grande} onPress={openHabitos} />;
      const it = items.get(h.id)!;
      const m = markOf(state, it, sel);
      const conCorazon = corazon?.id === h.id;
      const sub = conCorazon && m !== 'ok' ? textoTarjeta(corazon, grande) : tileText(state, it, sel);
      return <Tile key={h.id} item={it} mark={m} sub={sub} corazon={conCorazon ? (m === 'ok' ? 'hecho' : 'activo') : null} grande={grande} onPress={() => tocar(it, m)} onLong={() => openDetail(it.id)} />;
    };

  const datos = e.habitos.filter((h) => h.estado === 'dato' && items.has(h.id));
  const guardar = (fn: (d: ReturnType<typeof dia2De>) => ReturnType<typeof dia2De>) => update((st) => ({ ...st, dia2: fn(dia2De(st, hoy)) }));
  const preguntas = preguntasSoltar(state, e, hoy);
  const repaso = hayRepasoDelMes(e, hoy);
  const nombreFocos = e.habitos.filter((h) => h.estado === 'foco').map((h) => h.nombre).join(', ');

  // Calendario del mes que se mira (hasta enero de 2026).
  const base = +hoy.slice(0, 4) * 12 + (+hoy.slice(5, 7) - 1) + mOff;
  const anio = Math.floor(base / 12);
  const mes = base % 12;
  const hayAnterior = anio * 12 + mes > PRIMER_MES.anio * 12 + PRIMER_MES.mes;
  const cal = celdasMes(state, e, anio, mes, hoy);
  const cmpMes = useMemo(() => comparativoMes(state, dia2De(state, hoy), anio, mes, hoy), [state, anio, mes, hoy]);
  const stMes = useMemo(() => estadisticasMes(state, dia2De(state, hoy), anio, mes, hoy), [state, anio, mes, hoy]);
  const st12 = useMemo(() => estadisticas12Meses(state, dia2De(state, hoy), hoy), [state, hoy]);
  const meses12 = useMemo(() => ultimos12Meses(state, dia2De(state, hoy), hoy), [state, hoy]);

  return (
    <View style={{ flex: 1, backgroundColor: color.bg }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 36 }}>
          <Text accessibilityRole="header" style={{ flex: 1, fontSize: 24, fontWeight: '700', color: color.fg }}>
            {esHoy ? (festejo.raro && resumen.nivel >= 3 ? 'Hoy llueven monedas' : frase(resumen.nivel, resumen.hechos)) : fechaLarga(sel)}
          </Text>
          <Pressable
            onPress={() => setMenu(true)}
            accessibilityLabel="Menú"
            style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.35)', alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ fontSize: 15, fontWeight: '700', color: color.fg }}>≡</Text>
          </Pressable>
        </View>

        {esHoy && repaso && (
          <Tarjeta>
            <Text style={{ fontSize: 15, fontWeight: '700', color: INK }}>Empieza {MESES_CAP[+hoy.slice(5, 7) - 1].toLowerCase()}. ¿Seguís con los mismos focos?</Text>
            <Text style={{ fontSize: 15, color: '#3d3c39' }}>{nombreFocos}.</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Boton lleno texto="Sigo con estos" onPress={() => guardar((d) => contestarRepaso(d, hoy))} />
              <Boton
                texto="Cambiar"
                onPress={() => {
                  guardar((d) => contestarRepaso(d, hoy));
                  openHabitos();
                }}
              />
            </View>
          </Tarjeta>
        )}
        {esHoy &&
          preguntas.map((p) => (
            <Tarjeta key={p.id}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: INK }}>
                {p.nombre}: {p.semanas >= 57 ? 'sin hechos hace mucho' : `${p.semanas} semanas sin hechos`}
              </Text>
              <Text style={{ fontSize: 15, color: '#3d3c39' }}>¿Lo soltás?</Text>
              {eligiendo === p.id ? (
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Boton lleno texto="Incorporado" onPress={() => { guardar((d) => responder(d, p.id, 'incorporado', hoy).e); setEligiendo(null); }} />
                  <Boton texto="Abandonado" onPress={() => { guardar((d) => responder(d, p.id, 'abandonado', hoy).e); setEligiendo(null); }} />
                </View>
              ) : (
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Boton lleno texto="Sí, lo suelto" onPress={() => setEligiendo(p.id)} />
                  <Boton texto="Todavía no" onPress={() => guardar((d) => responder(d, p.id, 'todavia', hoy).e)} />
                </View>
              )}
            </Tarjeta>
          ))}

        <Grilla celdas={celdas('foco', 4)} columnas={2} render={render(true)} />
        <Grilla celdas={celdas('extra', 6)} columnas={3} render={render(false)} />
        {datos.length > 0 && (
          <Grilla
            celdas={datos}
            columnas={3}
            render={function celdaDato(h) {
              const it = items.get(h.id)!;
              const aj = ajustesDe(state, h.id);
              const unidad = aj?.unidad ?? '';
              const cargado = valorDe(state, h.id, sel);
              const ult = cargado !== undefined ? cargado : ultimoAntes(state, h.id, sel)?.valor;
              const inicio = ult ?? (unidad === 'kg' ? 70 : 80);
              return (
                <TileDato
                  key={h.id}
                  item={it}
                  hecho={cargado !== undefined}
                  valor={ult !== undefined ? formatoValor(ult, unidad) : ''}
                  onPress={() => setEntrada({ id: h.id, v: inicio, dia: sel })}
                  onLong={() => openDetail(it.id)}
                />
              );
            }}
          />
        )}
        {entrada && entrada.dia === sel && items.get(entrada.id) && (
          <Tarjeta>
            <Text style={{ fontSize: 15, fontWeight: '700', color: INK }}>
              {items.get(entrada.id)!.label} · {esHoy ? 'hoy' : fechaLarga(sel).toLowerCase()}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
              <Pressable
                accessibilityLabel="Menos"
                onPress={() => setEntrada({ ...entrada, v: Math.round((entrada.v - (ajustesDe(state, entrada.id)?.paso ?? 0.1)) * 100) / 100 })}
                style={{ width: 44, height: 44, borderRadius: 12, borderWidth: 1, borderColor: '#d9d6cc', alignItems: 'center', justifyContent: 'center' }}
              >
                <Text style={{ fontSize: 24, color: INK }}>−</Text>
              </Pressable>
              <Text style={{ minWidth: 120, textAlign: 'center', fontSize: 24, fontWeight: '700', color: INK, fontVariant: ['tabular-nums'] }}>
                {formatoValor(entrada.v, ajustesDe(state, entrada.id)?.unidad ?? '')}
              </Text>
              <Pressable
                accessibilityLabel="Más"
                onPress={() => setEntrada({ ...entrada, v: Math.round((entrada.v + (ajustesDe(state, entrada.id)?.paso ?? 0.1)) * 100) / 100 })}
                style={{ width: 44, height: 44, borderRadius: 12, borderWidth: 1, borderColor: '#d9d6cc', alignItems: 'center', justifyContent: 'center' }}
              >
                <Text style={{ fontSize: 24, color: INK }}>+</Text>
              </Pressable>
            </View>
            <Text style={{ fontSize: 12, color: '#5f5e5a', textAlign: 'center' }}>
              {(() => {
                const a = ultimoAntes(state, entrada.id, sel);
                return a ? `Anterior: ${formatoValor(a.valor, ajustesDe(state, entrada.id)?.unidad ?? '')} (${+a.fecha.slice(8)}/${+a.fecha.slice(5, 7)})` : 'Primer registro';
              })()}
            </Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Boton
                lleno
                texto="Guardar"
                onPress={() => {
                  const it = items.get(entrada.id)!;
                  update((st) => guardarValor(st, it, sel, entrada.v, new Date()));
                  logEvent('casilla_marcada', { item: it.id, dia: sel, a: 'valor', desde: 'hoy2_dato' });
                  setEntrada(null);
                }}
              />
              <Boton texto="Cancelar" onPress={() => setEntrada(null)} />
            </View>
            {valorDe(state, entrada.id, sel) !== undefined && (
              <Pressable
                onPress={() => {
                  const it = items.get(entrada.id)!;
                  update((st) => quitarValor(st, it, sel, new Date()));
                  setEntrada(null);
                }}
                style={{ padding: 10, borderRadius: 10, backgroundColor: '#ece9e1', alignItems: 'center' }}
              >
                <Text style={{ fontSize: 15, fontWeight: '600', color: INK }}>Quitar el valor de este día</Text>
              </Pressable>
            )}
          </Tarjeta>
        )}

        <Tarjeta>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Pressable disabled={!hayAnterior} onPress={() => setMOff(mOff - 1)} accessibilityLabel="Mes anterior" style={{ width: 36, height: 32, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 24, color: hayAnterior ? INK : '#c9c6bb' }}>‹</Text>
            </Pressable>
            <Pressable onPress={() => { setMOff(0); setSel(hoy); }} accessibilityLabel="Volver al mes actual">
              <Text style={{ fontSize: 15, fontWeight: '700', color: INK }}>{MESES_CAP[mes]} {anio}</Text>
            </Pressable>
            <Pressable disabled={mOff >= 0} onPress={() => setMOff(mOff + 1)} accessibilityLabel="Mes siguiente" style={{ width: 36, height: 32, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 24, color: mOff < 0 ? INK : '#c9c6bb' }}>›</Text>
            </Pressable>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
            {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((w, i) => (
              <Text key={i} style={{ width: '13.2%', textAlign: 'center', fontSize: 12, color: '#8c8a83' }}>{w}</Text>
            ))}
            {cal.map((c, i) => {
              if (!c.fecha) return <View key={i} style={{ width: '13.2%', height: 32 }} />;
              const col = c.nivel === null ? null : COLOR_NIVEL[c.nivel];
              const elegido = c.fecha === sel;
              return (
                <Pressable
                  key={i}
                  disabled={c.futuro}
                  onPress={() => setSel(c.fecha === hoy ? hoy : c.fecha!)}
                  accessibilityLabel={fechaLarga(c.fecha)}
                  style={{
                    width: '13.2%',
                    height: 32,
                    borderRadius: 8,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: col ? col.bg : 'transparent',
                    borderWidth: elegido ? 2 : 1,
                    borderStyle: col || elegido ? 'solid' : 'dashed',
                    borderColor: elegido ? INK : col ? col.bg : '#e3e1da',
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: elegido ? '700' : '400', color: col ? col.fg : c.futuro ? '#c9c6bb' : '#8c8a83' }}>{+c.fecha.slice(8)}</Text>
                </Pressable>
              );
            })}
          </View>
          <Cuatro s={stMes} c={cmpMes} anterior={MONTH[mes === 0 ? 11 : mes - 1]} />
        </Tarjeta>

        <Tarjeta>
          <Text style={{ fontSize: 15, fontWeight: '700', color: INK }}>Últimos 12 meses (%)</Text>
          <Barras meses={meses12} />
          <View style={{ flexDirection: 'row', gap: 16 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: INK }}>{st12.valorGeneral}%</Text>
              <Text style={{ fontSize: 12, color: '#5f5e5a' }}>valor general: promedio de los hábitos</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, fontWeight: '700', color: INK }}>{st12.masConstante?.nombre ?? '-'}</Text>
              <Text style={{ fontSize: 12, color: '#5f5e5a' }}>{st12.masConstante ? `el más constante: ${st12.masConstante.pct}%` : ''}</Text>
            </View>
          </View>
        </Tarjeta>
      </ScrollView>
      {disparo > 0 && <Festejo key={disparo} tipo={festejo.tipo} nivel={resumenHoy.nivel} />}
      <Modal visible={menu} transparent animationType="fade" onRequestClose={() => setMenu(false)}>
        <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.25)' }} onPress={() => setMenu(false)} accessibilityLabel="Cerrar menú">
          <View style={{ position: 'absolute', top: 64, right: 16, backgroundColor: '#ffffff', borderRadius: 14, padding: 8, minWidth: 200 }}>
            {([['habitos', 'Hábitos'], ['lab', 'Laboratorio'], ['ajustes', 'Ajustes']] as [Destino, string][]).map(([d, nom]) => (
              <Pressable key={d} onPress={() => { setMenu(false); abrir(d); }} style={{ paddingVertical: 12, paddingHorizontal: 16 }}>
                <Text style={{ fontSize: 15, fontWeight: '600', color: INK }}>{nom}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}
