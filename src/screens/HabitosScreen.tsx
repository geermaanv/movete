import { useState } from 'react';
import { Alert, ScrollView, Text, TextInput, View } from 'react-native';
import { dayKey } from '../logic/dates';
import { habitStrength, newId } from '../logic/plan';
import { useStore } from '../logic/store';
import type { HabitKind } from '../logic/types';
import { Button } from '../ui/Button';
import { DayRow, Strength } from '../ui/Grid';
import { C, s } from '../ui/theme';

export function HabitosScreen({ now }: { now: Date }) {
  const { state, update } = useStore();
  const [name, setName] = useState('');
  const [kind, setKind] = useState<HabitKind>('evitar');
  const today = dayKey(now);
  const active = state.habits.filter((h) => !h.archived);
  const archived = state.habits.filter((h) => h.archived);

  const toggle = (id: string, day: string) =>
    update((st) => ({
      ...st,
      habits: st.habits.map((h) =>
        h.id !== id ? h : { ...h, days: h.days.includes(day) ? h.days.filter((d) => d !== day) : [...h.days, day].sort() },
      ),
    }));

  const add = () => {
    const n = name.trim();
    if (!n) return;
    update((st) => ({ ...st, habits: [...st.habits, { id: newId(), name: n, kind, archived: false, createdAt: today, days: [] }] }));
    setName('');
  };

  const archive = (id: string, archivedValue: boolean) =>
    update((st) => ({ ...st, habits: st.habits.map((h) => (h.id === id ? { ...h, archived: archivedValue } : h)) }));

  return (
    <ScrollView contentContainerStyle={s.scroll}>
      <Text style={s.h1}>Hábitos</Text>
      <Text style={s.muted}>
        Hábitos de “hacer” (leer, caminar) o de “evitar” (sin pan, sin azúcar): marcás el día si lo cumpliste.
        Tocá un cuadrado para marcar o desmarcar ese día. Aviso diario a las {state.settings.habitCheckHour}:00.
      </Text>

      {active.map((h) => {
        const days = new Set(h.days);
        const done = days.has(today);
        return (
          <View key={h.id} style={[s.card, { marginTop: 10 }]}>
            <View style={s.between}>
              <View style={{ flex: 1 }}>
                <Text style={s.text}>{h.name}</Text>
                <Text style={s.muted}>{h.kind === 'evitar' ? 'evitar' : 'hacer'}</Text>
              </View>
              <Button title={done ? '✓ Hoy' : h.kind === 'evitar' ? 'Hoy lo evité' : 'Hoy lo hice'} selected={done} onPress={() => toggle(h.id, today)} />
            </View>
            <View style={[s.between, { marginTop: 8 }]}>
              <DayRow days={days} now={now} onToggle={(d) => toggle(h.id, d)} />
              <Strength value={habitStrength(days, now)} />
            </View>
            <Text
              style={[s.muted, { marginTop: 8 }]}
              onPress={() =>
                Alert.alert('Archivar', `¿Archivar "${h.name}"? Se conserva el historial.`, [
                  { text: 'Cancelar', style: 'cancel' },
                  { text: 'Archivar', onPress: () => archive(h.id, true) },
                ])
              }
            >
              Archivar
            </Text>
          </View>
        );
      })}

      <Text style={s.h2}>Nuevo hábito</Text>
      <View style={s.card}>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Ej.: Sin pan"
          placeholderTextColor={C.muted}
          style={{ borderWidth: 1, borderColor: C.line, borderRadius: 8, padding: 10, fontSize: 15, color: C.fg }}
        />
        <View style={[s.row, { marginTop: 10 }]}>
          <Button title="Evitar" selected={kind === 'evitar'} onPress={() => setKind('evitar')} />
          <Button title="Hacer" selected={kind === 'hacer'} onPress={() => setKind('hacer')} />
          <View style={{ flex: 1 }} />
          <Button title="Agregar" primary onPress={add} />
        </View>
      </View>

      {archived.length > 0 && <Text style={s.h2}>Archivados</Text>}
      {archived.map((h) => (
        <View key={h.id} style={[s.card, s.between]}>
          <Text style={s.muted}>{h.name} · {h.days.length} días</Text>
          <Button title="Reactivar" onPress={() => archive(h.id, false)} />
        </View>
      ))}
    </ScrollView>
  );
}
