/**
 * Detalle de un hábito en la 2.0 (paso 3 del pedido): estado (Foco, Extra, Incorporado, Abandonado), estadísticas,
 * últimos 30 días y la tarjeta de Ajustes. Lo demás (dato del día, hitos, "lo hago después de…", mínimo) está congelado.
 */
import { type ReactNode, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { type AjustesHabito, ajustar, ajustesDe } from '../logic/ajustes2';
import { addDaysKey, dayKey } from '../logic/dates';
import { itemById, markOf, yearStat } from '../logic/board';
import { type Estado } from '../logic/dia';
import { cambiar, dia2De } from '../logic/estado2';
import { logEvent } from '../logic/eventlog';
import { useStore } from '../logic/store';

const INK = '#1d1d1b';
const HECHO = { bg: '#bfe3cf', border: '#6fb78f' };
const GRUPOS = ['físico', 'mente', 'alimentación', 'descanso'];
const ESTADOS: [Estado, string][] = [['foco', 'Foco'], ['extra', 'Extra'], ['incorporado', 'Incorporado'], ['abandonado', 'Abandonado']];

function Tarjeta({ children }: { children: ReactNode }) {
  return <View style={{ backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e3e1da', borderRadius: 14, padding: 16, gap: 16 }}>{children}</View>;
}

function Chip({ texto, activo, onPress }: { texto: string; activo: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: activo ? INK : '#d9d6cc', backgroundColor: activo ? INK : '#ffffff' }}>
      <Text style={{ fontSize: 15, fontWeight: '600', color: activo ? '#ffffff' : INK }}>{texto}</Text>
    </Pressable>
  );
}

function Paso({ etiqueta, valor, onMenos, onMas }: { etiqueta: string; valor: string; onMenos: () => void; onMas: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Text style={{ fontSize: 15, color: INK }}>{etiqueta}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Pressable onPress={onMenos} accessibilityLabel={`Bajar ${etiqueta}`} style={{ width: 36, height: 36, borderRadius: 10, borderWidth: 1, borderColor: '#d9d6cc', alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 24, color: INK }}>−</Text>
        </Pressable>
        <Text style={{ fontSize: 15, fontWeight: '700', color: INK, minWidth: 56, textAlign: 'center', fontVariant: ['tabular-nums'] }}>{valor}</Text>
        <Pressable onPress={onMas} accessibilityLabel={`Subir ${etiqueta}`} style={{ width: 36, height: 36, borderRadius: 10, borderWidth: 1, borderColor: '#d9d6cc', alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 24, color: INK }}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

export function Detalle2Screen({ itemId, now, close }: { itemId: string; now: Date; close: () => void }) {
  const { state, update } = useStore();
  const hoy = dayKey(now);
  const e = dia2De(state, hoy);
  const item = itemById(state, itemId);
  const h = e.habitos.find((x) => x.id === itemId);
  const [aviso, setAviso] = useState('');
  if (!item || !h) {
    return (
      <View style={{ flex: 1, padding: 16, backgroundColor: '#f6f5f1' }}>
        <Pressable onPress={close}><Text style={{ fontSize: 15, fontWeight: '600', color: INK }}>‹ Volver</Text></Pressable>
      </View>
    );
  }
  const aj = ajustesDe(state, itemId) as AjustesHabito;
  const y = yearStat(state, item, hoy);
  const log = Array.from({ length: 30 }, (_, i) => addDaysKey(hoy, i - 29)).map((d) => markOf(state, item, d));

  const poner = (a: Estado) => {
    const r = cambiar(e, itemId, a, hoy);
    if (!r.ok) {
      setAviso(r.motivo ?? '');
      return;
    }
    setAviso('');
    update((st) => ({ ...st, dia2: r.e }));
    logEvent('config_cambiada', { campo: 'estado_habito', item: itemId, despues: a });
  };
  const ajuste = (patch: Parameters<typeof ajustar>[2]) => {
    const r = ajustar(state, itemId, patch);
    if (!r.ok) {
      setAviso(r.motivo);
      return;
    }
    setAviso('');
    update(() => r.state);
    logEvent('config_cambiada', { campo: 'ajuste_habito', item: itemId, despues: JSON.stringify(patch) });
  };
  const paso = aj.unidad === 's' ? 5 : 1;
  const sufijo = aj.unidad === 's' ? ' s' : '';

  return (
    <ScrollView style={{ backgroundColor: '#f6f5f1' }} contentContainerStyle={{ padding: 16, gap: 16 }}>
      <Pressable onPress={close} accessibilityLabel="Volver" style={{ alignSelf: 'flex-start' }}>
        <Text style={{ fontSize: 15, fontWeight: '600', color: INK }}>‹ Volver</Text>
      </Pressable>
      <Text accessibilityRole="header" style={{ fontSize: 24, fontWeight: '700', color: INK }}>{item.label}</Text>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {ESTADOS.map(([est, nom]) => <Chip key={est} texto={nom} activo={h.estado === est} onPress={() => poner(est)} />)}
      </View>
      {!!aviso && <Text style={{ fontSize: 12, color: '#5f5e5a' }}>{aviso}</Text>}

      <Tarjeta>
        <View style={{ flexDirection: 'row', gap: 16 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 24, fontWeight: '700', color: INK }}>{y.n}</Text>
            <Text style={{ fontSize: 12, color: '#5f5e5a' }}>veces en el año</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 24, fontWeight: '700', color: INK }}>{y.pct}%</Text>
            <Text style={{ fontSize: 12, color: '#5f5e5a' }}>del año</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
          {log.map((m, i) => (
            <View key={i} style={{ width: 20, height: 20, borderRadius: 5, backgroundColor: m === 'ok' ? HECHO.bg : '#ece9e1', borderWidth: 1, borderColor: m === 'ok' ? HECHO.border : '#ece9e1', borderStyle: m === 'skip' ? 'dashed' : 'solid' }} />
          ))}
        </View>
      </Tarjeta>

      <Tarjeta>
        <Text style={{ fontSize: 15, fontWeight: '700', color: INK }}>Ajustes</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 15, color: INK }}>Se marca con</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Chip texto="Sí o No" activo={aj.tipo === 'yn'} onPress={() => ajuste({ tipo: 'yn' })} />
            <Chip texto="Cantidad" activo={aj.tipo === 'num'} onPress={() => ajuste({ tipo: 'num' })} />
          </View>
        </View>
        {aj.tipo === 'num' && (
          <>
            <Paso etiqueta="Cantidad" valor={`${aj.cant}${sufijo}`} onMenos={() => ajuste({ cant: Math.max(1, aj.cant - paso) })} onMas={() => ajuste({ cant: aj.cant + paso })} />
            <Paso etiqueta="Sube por semana" valor={`+${aj.inc}${sufijo}`} onMenos={() => ajuste({ inc: Math.max(0, aj.inc - paso) })} onMas={() => ajuste({ inc: aj.inc + paso })} />
          </>
        )}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {GRUPOS.map((g) => <Chip key={g} texto={g} activo={aj.grupo === g} onPress={() => ajuste({ grupo: g })} />)}
        </View>
      </Tarjeta>
    </ScrollView>
  );
}
