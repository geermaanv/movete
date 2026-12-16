import { useMemo, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { boardItems } from '../logic/board';
import { applyText, type LineError, toText } from '../logic/catalogo';
import { dayKey } from '../logic/dates';
import { logEvent } from '../logic/eventlog';
import { shareFile } from '../logic/export';
import { useStore } from '../logic/store';
import { Button } from '../ui/Button';
import { C, s } from '../ui/theme';

/** Hábitos y ejercicios como texto (v1.5): una línea por casilla, en el orden del tablero. */
export function HabitosScreen({ now }: { now: Date }) {
  const { state, update } = useStore();
  const saved = useMemo(() => toText(state, boardItems(state).map((i) => i.id)), [state]);
  // Sin cambios propios, se muestra lo guardado (también si cambia desde otra pantalla).
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft ?? saved;
  const [errors, setErrors] = useState<LineError[]>([]);
  const [msg, setMsg] = useState('');
  const dirty = draft !== null && draft !== saved;

  const save = () => {
    const r = applyText(state, text, dayKey(now), new Date());
    setErrors(r.errors);
    if (r.errors.length) {
      setMsg('');
      return;
    }
    update(() => r.state);
    setDraft(null);
    logEvent('config_cambiada', { campo: 'habitos_texto', despues: text });
    setMsg('Guardado.');
  };

  return (
    <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
      <Text style={s.h1}>Hábitos</Text>
      <Text style={s.muted}>Una línea por casilla, en el orden del tablero:</Text>
      <Text style={[s.text, { fontFamily: 'monospace', fontSize: 12, marginTop: 4 }]}>
        Título: unidad, cantidad, +incremento, semana, mín N, grupo{'\n'}
        Sin pan: sí/no, alimentación{'\n'}
        {'>'} cómo se hace (opcional, en la línea de abajo)
      </Text>
      <Text style={[s.muted, { marginTop: 4 }]}>
        # adelante = archivado o desactivado (el historial queda). Lo de los [ ] lo pone la app: no lo cambies; una línea nueva va sin [ ].
      </Text>

      <TextInput
        value={text}
        onChangeText={(t) => {
          setDraft(t);
          setMsg('');
        }}
        multiline
        autoCapitalize="none"
        autoCorrect={false}
        textAlignVertical="top"
        style={{
          marginTop: 10,
          minHeight: 360,
          borderWidth: 1,
          borderColor: errors.length ? '#c2412c' : C.line,
          borderRadius: 10,
          padding: 10,
          fontFamily: 'monospace',
          fontSize: 12,
          lineHeight: 18,
          color: C.fg,
          backgroundColor: '#ffffff',
        }}
      />

      {errors.length > 0 && (
        <View style={[s.card, { marginTop: 10, borderColor: '#c2412c' }]}>
          <Text style={[s.text, { fontWeight: '700' }]}>No se guardó nada. Revisá:</Text>
          {errors.map((e) => (
            <Text key={e.line + e.msg} style={[s.text, { marginTop: 4 }]}>
              Línea {e.line}: {e.msg}
            </Text>
          ))}
        </View>
      )}
      {!!msg && <Text style={[s.muted, { marginTop: 8 }]}>{msg}</Text>}

      <View style={[s.row, { marginTop: 10, flexWrap: 'wrap' }]}>
        <Button title="Guardar" primary onPress={save} />
        {dirty && (
          <Button
            title="Descartar cambios"
            onPress={() => {
              setDraft(null);
              setErrors([]);
            }}
          />
        )}
        <Button title="Compartir texto" onPress={() => shareFile('habitos', 'txt', text).catch(() => {})} />
      </View>
      <Text style={[s.muted, { marginTop: 10 }]}>
        Los ejercicios del catálogo suben solos si pudiste hablar y la técnica fue limpia: a mano solo se pueden bajar. Un hábito nuevo con cantidad no es del catálogo y no tiene revisión de seguridad: cuidá lo que escribís. Para pegar un texto editado en la Mac: copialo y pegalo acá.
      </Text>
    </ScrollView>
  );
}
