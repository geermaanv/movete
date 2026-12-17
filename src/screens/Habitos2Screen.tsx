/**
 * Hábitos de la 2.0 (paso 3 del pedido): focos "n de 4", extras "n de 6", lugares libres y archivados con su motivo.
 * Un hábito nuevo ocupa un lugar libre; para sumar uno hay que incorporar o abandonar otro antes.
 * Diseño: docs/prototipos/v2.0-estrellas ("Pantalla Hábitos" y "Lugares libres").
 */
import { type ReactNode, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { boardItems, yearStat } from '../logic/board';
import { dayKey } from '../logic/dates';
import { TOPE_EXTRAS, TOPE_FOCOS, type Estado, type Habito } from '../logic/dia';
import { cambiar, dia2De, nuevoHabito } from '../logic/estado2';
import { logEvent } from '../logic/eventlog';
import { useStore } from '../logic/store';
import { Volver } from '../ui/Volver';

const INK = '#1d1d1b';
const BG = '#f6f5f1';

function Tarjeta({ children }: { children: ReactNode }) {
  return <View style={{ backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e3e1da', borderRadius: 14, padding: 16, gap: 16 }}>{children}</View>;
}

function Fila({ nombre, meta, onPress, punteada }: { nombre: string; meta?: string; onPress: () => void; punteada?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 0 }}
    >
      <Text style={{ fontSize: 15, fontWeight: punteada ? '400' : '600', color: punteada ? '#8c8a83' : INK }}>{nombre}</Text>
      {!!meta && <Text style={{ fontSize: 12, color: '#5f5e5a', fontVariant: ['tabular-nums'] }}>{meta}</Text>}
    </Pressable>
  );
}

export function Habitos2Screen({ now, openDetail, volver }: { now: Date; openDetail: (itemId: string) => void; volver: () => void }) {
  const { state, update } = useStore();
  const hoy = dayKey(now);
  const e = dia2De(state, hoy);
  const items = new Map(boardItems({ ...state, order: undefined }).map((i) => [i.id, i]));
  const [slot, setSlot] = useState<'foco' | 'extra' | 'dato' | null>(null);
  const [nombre, setNombre] = useState('');
  const [aviso, setAviso] = useState('');
  const [unidad, setUnidad] = useState('kg');

  const meta = (h: Habito) => {
    const it = items.get(h.id);
    if (!it) return '';
    const y = yearStat(state, it, hoy);
    return `${y.pct}% - ${y.n}`;
  };
  const focos = e.habitos.filter((h) => h.estado === 'foco');
  const extras = e.habitos.filter((h) => h.estado === 'extra');
  const datos = e.habitos.filter((h) => h.estado === 'dato');
  const archivados = e.habitos.filter((h) => h.estado === 'incorporado' || h.estado === 'abandonado' || h.porPreguntar);

  const poner = (id: string, a: Estado) => {
    const r = cambiar(e, id, a, hoy);
    if (!r.ok) {
      setAviso(r.motivo ?? '');
      return;
    }
    update((st) => ({ ...st, dia2: r.e }));
    logEvent('config_cambiada', { campo: 'estado_habito', item: id, despues: a });
    setSlot(null);
    setAviso('');
  };

  const crearEn = () => {
    if (!slot) return;
    const r = nuevoHabito(state, nombre, slot, hoy, unidad);
    if (!r.ok) {
      setAviso(r.motivo === 'falta el nombre' ? 'Escribí un nombre' : (r.motivo ?? ''));
      return;
    }
    update(() => r.state);
    logEvent('config_cambiada', { campo: 'habito_nuevo', despues: nombre.trim() });
    setNombre('');
    setSlot(null);
    setAviso('');
  };

  const libres = (n: number, tope: number, rol: 'foco' | 'extra') =>
    Array.from({ length: Math.max(0, tope - n) }, (_, i) => <Fila key={`l${rol}${i}`} punteada nombre="+ Lugar libre" onPress={() => { setSlot(rol); setAviso(''); }} />);

  if (slot) {
    return (
      <ScrollView style={{ backgroundColor: BG }} contentContainerStyle={{ padding: 16, gap: 16 }} keyboardShouldPersistTaps="handled">
        <Volver onPress={() => setSlot(null)} etiqueta="Volver a Hábitos" />
        <Text style={{ fontSize: 24, fontWeight: '700', color: INK }}>{slot === 'dato' ? 'Dato nuevo' : `Lugar libre de ${slot}`}</Text>
        {slot === 'dato' && <Text style={{ fontSize: 12, color: '#5f5e5a' }}>Un dato se carga con un valor, no suma al color del día y no tiene tope.</Text>}
        <Tarjeta>
          <Text style={{ fontSize: 15, fontWeight: '700', color: INK }}>{slot === 'dato' ? 'Dato nuevo' : 'Hábito nuevo'}</Text>
          <TextInput value={nombre} onChangeText={setNombre} placeholder="Nombre" style={{ borderWidth: 1, borderColor: '#d9d6cc', borderRadius: 10, padding: 10, fontSize: 15, color: INK }} />
          {slot === 'dato' && (
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 15, color: INK }}>Unidad</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {['kg', 'cm', '%'].map((u) => (
                  <Pressable key={u} onPress={() => setUnidad(u)} style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: unidad === u ? INK : '#d9d6cc', backgroundColor: unidad === u ? INK : '#ffffff' }}>
                    <Text style={{ fontSize: 15, fontWeight: '600', color: unidad === u ? '#ffffff' : INK }}>{u}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}
          <Pressable onPress={crearEn} style={{ padding: 10, borderRadius: 10, backgroundColor: INK, alignItems: 'center' }}>
            <Text style={{ fontSize: 15, fontWeight: '600', color: '#ffffff' }}>{slot === 'dato' ? 'Crear dato' : 'Crear en este lugar'}</Text>
          </Pressable>
        </Tarjeta>
        {archivados.length > 0 && (
          <Tarjeta>
            <Text style={{ fontSize: 15, fontWeight: '700', color: INK }}>Volver a uno archivado</Text>
            {archivados.map((h) => (
              <Fila key={h.id} nombre={h.nombre} meta={h.estado === 'abandonado' ? 'abandonado' : 'incorporado'} onPress={() => poner(h.id, slot)} />
            ))}
          </Tarjeta>
        )}
        {!!aviso && <Text style={{ fontSize: 12, color: '#5f5e5a' }}>{aviso}</Text>}
      </ScrollView>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: BG }} contentContainerStyle={{ padding: 16, gap: 16 }}>
      <Volver onPress={volver} etiqueta="Volver a Hoy" />
      <Text accessibilityRole="header" style={{ fontSize: 24, fontWeight: '700', color: INK }}>Hábitos</Text>
      <Tarjeta>
        <Text style={{ fontSize: 15, fontWeight: '700', color: INK }}>Focos · {focos.length} de {TOPE_FOCOS}</Text>
        <View>
          {focos.map((h) => <Fila key={h.id} nombre={h.nombre} meta={meta(h)} onPress={() => openDetail(h.id)} />)}
          {libres(focos.length, TOPE_FOCOS, 'foco')}
        </View>
      </Tarjeta>
      <Tarjeta>
        <Text style={{ fontSize: 15, fontWeight: '700', color: INK }}>Extras · {extras.length} de {TOPE_EXTRAS}</Text>
        <View>
          {extras.map((h) => <Fila key={h.id} nombre={h.nombre} meta={meta(h)} onPress={() => openDetail(h.id)} />)}
          {libres(extras.length, TOPE_EXTRAS, 'extra')}
        </View>
      </Tarjeta>
      <Tarjeta>
        <Text style={{ fontSize: 15, fontWeight: '700', color: INK }}>Datos, no suman al color del día</Text>
        <View>
          {datos.map((h) => <Fila key={h.id} nombre={h.nombre} onPress={() => openDetail(h.id)} />)}
          <Fila punteada nombre="+ Dato nuevo" onPress={() => { setSlot('dato'); setAviso(''); }} />
        </View>
      </Tarjeta>
      {archivados.length > 0 && (
        <Tarjeta>
          <Text style={{ fontSize: 15, fontWeight: '700', color: INK }}>Archivados</Text>
          <View>
            {archivados.map((h) => (
              <Fila key={h.id} nombre={h.nombre} meta={h.estado === 'incorporado' ? 'incorporado' : 'abandonado'} onPress={() => openDetail(h.id)} />
            ))}
          </View>
        </Tarjeta>
      )}
    </ScrollView>
  );
}
