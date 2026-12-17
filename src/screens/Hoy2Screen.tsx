/**
 * Hoy de la 2.0 (pasos 2 y 4 del pedido): focos y extras, fondo y frase según el día, tarjetas de arriba solo
 * cuando corresponden, calendario del mes (se elige un día para verlo o corregirlo) y estadísticas del mes y del año.
 * Diseño: docs/prototipos/v2.0-estrellas. Reglas: docs/estrategia/definicion-de-hecho.md.
 * Un toque recorre hecho, salteado y sin marcar (en un día pasado solo hecho y sin marcar); mantener apretado abre el detalle.
 */
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, ScrollView, Switch, Text, View, useWindowDimensions } from 'react-native';
import { type BoardItem, boardItems, markOf, setMark, tileText } from '../logic/board';
import { COLOR_NIVEL, frase, type Habito, type Nivel } from '../logic/dia';
import { dayKey, MONTH, WEEKDAY } from '../logic/dates';
import { contestarRepaso, dia2De, hayRepasoDelMes, preguntasSoltar, responder, resumenDelDia, tomarFoto } from '../logic/estado2';
import { type ComparativoMes, celdasMes, comparativoMes, estadisticas12Meses, estadisticasMes, ultimos12Meses } from '../logic/estadisticas2';
import { ajustesDe } from '../logic/ajustes2';
import { logEvent } from '../logic/eventlog';
import { activarAvisos, propuesta } from '../logic/plan2';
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

function Tile({ item, mark, sub, grande, onPress, onLong }: { item: BoardItem; mark: Mark; sub: string; grande: boolean; onPress: () => void; onLong: () => void }) {
  const ok = mark === 'ok';
  const skip = mark === 'skip';
  const no = mark === 'no';
  // Alegría: el check "salta" un instante al marcar (una vez por marca).
  const [escala] = useState(() => new Animated.Value(1));
  const antes = useRef(mark);
  useEffect(() => {
    if (mark === 'ok' && antes.current !== 'ok')
      Animated.sequence([
        Animated.timing(escala, { toValue: 1.06, duration: 120, useNativeDriver: true }),
        Animated.spring(escala, { toValue: 1, useNativeDriver: true }),
      ]).start();
    antes.current = mark;
  }, [mark, escala]);
  return (
    <Animated.View style={{ flex: 1, transform: [{ scale: escala }] }}>
      <Pressable
        onPress={onPress}
        onLongPress={onLong}
        delayLongPress={500}
        accessibilityLabel={`${item.label}: ${ok ? 'hecho' : no ? 'no' : skip ? 'salteado' : 'sin marcar'}. Mantener apretado para ver el detalle`}
        style={({ pressed }) => ({
          flex: 1,
          minHeight: grande ? 88 : 72,
          borderRadius: 12,
          borderWidth: skip ? 1.5 : 1,
          borderStyle: skip ? 'dashed' : 'solid',
          borderColor: ok ? HECHO.border : skip ? '#b9b6ab' : no ? '#c9c6bb' : '#e3e1da',
          backgroundColor: ok ? HECHO.bg : skip || no ? '#ece9e1' : '#ffffff',
          padding: 8,
          justifyContent: 'space-between',
          opacity: pressed ? 0.85 : 1,
        })}
      >
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 4 }}>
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

const CONFETI = ['#e8624a', '#f0c53d', '#2f9e6b', '#2a8bd6', '#ffffff'];

/** Confeti: 18 piezas una vez en verde; 44 piezas en dos pasadas en celeste. Se muestra al subir de nivel hoy. */
function Confeti({ nivel, disparo }: { nivel: Nivel; disparo: number }) {
  const { width, height } = useWindowDimensions();
  const n = nivel === 4 ? 44 : 18;
  const pasadas = nivel === 4 ? 2 : 1;
  const [anim] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!disparo) return;
    anim.setValue(0);
    Animated.sequence(
      Array.from({ length: pasadas }, () => Animated.timing(anim, { toValue: 1, duration: 1800, easing: Easing.out(Easing.quad), useNativeDriver: true })).flatMap((a, i) => (i ? [Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }), a] : [a])),
    ).start();
  }, [disparo, pasadas, anim]);
  if (!disparo) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' }}>
      {Array.from({ length: n }, (_, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: (2 + (i * 97) / n) * (width / 100),
            top: -20,
            width: 6 + (i % 3) * 2,
            height: 9 + (i % 4) * (nivel === 4 ? 3 : 2),
            borderRadius: 2,
            backgroundColor: CONFETI[i % 5],
            opacity: anim.interpolate({ inputRange: [0, 0.1, 0.85, 1], outputRange: [0, 1, 1, 0] }),
            transform: [
              { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [0, height * (0.55 + (i % 5) * 0.08)] }) },
              { rotate: anim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${(i % 2 ? 1 : -1) * (180 + i * 13)}deg`] }) },
            ],
          }}
        />
      ))}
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
  // null = automático: se compacta con la primera marca del día; tocar el encabezado fija abierta o cerrada.
  const [planAbierto, setPlanAbierto] = useState<boolean | null>(null);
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

  // Confeti solo al subir a verde o celeste en el día de hoy.
  const nivelAntes = useRef(resumenHoy.nivel);
  useEffect(() => {
    if (esHoy && resumenHoy.nivel >= 3 && resumenHoy.nivel > nivelAntes.current) setDisparo((d) => d + 1);
    nivelAntes.current = resumenHoy.nivel;
  }, [resumenHoy.nivel, esHoy]);

  const celdas = (estado: 'foco' | 'extra', tope: number) => {
    const hs: (Habito | null)[] = e.habitos.filter((h) => h.estado === estado && items.has(h.id));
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
      return <Tile key={h.id} item={it} mark={m} sub={tileText(state, it, sel)} grande={grande} onPress={() => tocar(it, m)} onLong={() => openDetail(it.id)} />;
    };

  const plan = useMemo(() => propuesta(state, dia2De(state, hoy), hoy, hoy), [state, hoy]);
  const avisosOn = !!state.planAvisos?.activo;
  const planDesplegado = planAbierto ?? resumenHoy.hechos === 0;
  const avance = Math.min(5, resumenHoy.puntos);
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
            {esHoy ? frase(resumen.nivel, resumen.hechos) : fechaLarga(sel)}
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

        {esHoy && plan.mostrar && (
          <Tarjeta>
            <Pressable
              onPress={() => setPlanAbierto(!planDesplegado)}
              accessibilityRole="button"
              accessibilityState={{ expanded: planDesplegado }}
              accessibilityLabel={planDesplegado ? 'Cerrar la propuesta' : 'Abrir la propuesta'}
              style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}
            >
              <Text accessibilityRole="header" style={{ flex: 1, fontSize: 15, fontWeight: '700', color: INK }}>{plan.titulo}</Text>
              {!planDesplegado && <Text style={{ fontSize: 12, fontWeight: '600', color: INK, fontVariant: ['tabular-nums'] }}>{avance} de 5</Text>}
              <Text style={{ fontSize: 12, fontWeight: '700', color: INK }}>{planDesplegado ? '▲' : '▼'}</Text>
            </Pressable>
            {!planDesplegado && (
              <View style={{ flexDirection: 'row', gap: 4 }} accessibilityLabel={`${avance} de 5`}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <View key={i} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: i < avance ? '#2f9e6b' : '#e3e1da' }} />
                ))}
              </View>
            )}
            {planDesplegado && (
              <>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {plan.items.map((x) => (
                    <View
                      key={x.id}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 10, borderWidth: 1, borderColor: x.hecho ? HECHO.border : '#d9d6cc', backgroundColor: x.hecho ? HECHO.bg : '#ffffff' }}
                    >
                      <Text style={{ fontSize: 12, fontWeight: '600', color: INK }}>{x.nombre}</Text>
                      {x.hecho && <Text style={{ fontSize: 12, fontWeight: '700', color: INK }}>✓</Text>}
                    </View>
                  ))}
                </View>
                <Text style={{ fontSize: 12, color: '#5f5e5a' }}>{plan.porque}</Text>
                <View style={{ gap: 4 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Text style={{ fontSize: 15, color: INK }}>Avisarme</Text>
                    <Switch
                      accessibilityLabel="Avisos del plan"
                      value={avisosOn}
                      onValueChange={(v) => {
                        update((st) => activarAvisos(st, v, new Date()));
                        logEvent('config_cambiada', { campo: 'avisos_plan', despues: v ? 'si' : 'no' });
                      }}
                      trackColor={{ false: '#d9d6cc', true: '#2f9e6b' }}
                      thumbColor="#ffffff"
                    />
                  </View>
                  <Text style={{ fontSize: 12, color: '#5f5e5a' }}>Hasta 2 avisos por día, a las 9:00 y a las 18:00.</Text>
                </View>
              </>
            )}
          </Tarjeta>
        )}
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
      <Confeti nivel={resumenHoy.nivel} disparo={disparo} />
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
