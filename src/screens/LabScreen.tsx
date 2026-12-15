import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { analyze, boardCsv, decisionPointsCsv, eventsJsonl, snacksCsv, VERDICT_LABEL } from '../logic/analysis';
import type { ExperimentResult } from '../logic/analysis';
import { addDaysKey, dayKey, formatDay, parseDayKey } from '../logic/dates';
import { allEvents, logEvent, logStats } from '../logic/eventlog';
import {
  activeOfKind, BASELINE_DAYS, closeExperiment, newExperiment, startExperiment, OPEN_TEMPLATES, TEMPLATE_BY_ID, weekCondition,
} from '../logic/experiments';
import { shareFile } from '../logic/export';
import { newId } from '../logic/plan';
import { useStore } from '../logic/store';
import type { Experiment, ExperimentDecision, ExperimentTemplate } from '../logic/types';
import { Button } from '../ui/Button';
import { C, s } from '../ui/theme';

const DECISION_LABEL: Record<ExperimentDecision, string> = { adoptar: 'Adoptar', descartar: 'Descartar', repetir: 'Repetir' };

function pct(x: number) {
  return `${Math.round(x * 100)}%`;
}

function ResultView({ r, kind }: { r: ExperimentResult; kind: Experiment['kind'] }) {
  const fmt = (x: number) => (kind === 'por_hora' ? pct(x) : `${pct(x)} en verde`);
  const max = Math.max(r.arms[0].value, r.arms[1].value, 0.01);
  return (
    <View style={{ marginTop: 10 }}>
      {r.arms.map((a) => (
        <View key={a.label} style={{ marginBottom: 6 }}>
          <View style={s.between}>
            <Text style={s.text}>{a.label}</Text>
            <Text style={[s.text, { fontWeight: '600' }]}>{fmt(a.value)} <Text style={s.muted}>(n={a.n})</Text></Text>
          </View>
          <View style={{ height: 6, backgroundColor: C.line, borderRadius: 3, marginTop: 3 }}>
            <View style={{ height: 6, width: `${Math.round((a.value / max) * 100)}%`, backgroundColor: C.accent, borderRadius: 3 }} />
          </View>
        </View>
      ))}
      <Text style={[s.text, { fontWeight: '700', marginTop: 4, color: r.verdict === 'clara' ? C.accent : C.fg }]}>{VERDICT_LABEL[r.verdict]}</Text>
      <Text style={s.muted}>{r.note}</Text>
    </View>
  );
}

function ActiveCard({ exp, now }: { exp: Experiment; now: Date }) {
  const { state, update } = useStore();
  const [closing, setClosing] = useState(false);
  const info = TEMPLATE_BY_ID[exp.template];
  const events = exp.kind === 'por_hora' ? allEvents(['punto_decision']) : [];
  const r = analyze(exp, state, events, now);
  const today = dayKey(now);
  const started = today >= exp.start;
  const current =
    !started ? `Empieza el ${formatDay(exp.start)}.`
      : exp.kind === 'por_hora' ? `Alrededor del ${pct(exp.pSilent ?? 0.3)} de las horas no llega aviso (sorteado).`
        : `Esta semana: ${info.conditions[weekCondition(exp, today)]}.`;

  const close = (decision: ExperimentDecision) => {
    update((st) => closeExperiment(st, exp.id, new Date(), decision, r.summary));
    setClosing(false);
  };

  return (
    <View style={[s.card, { borderColor: C.accent, borderWidth: 2 }]}>
      <Text style={s.muted}>{exp.kind === 'por_hora' ? 'Por hora' : 'Semanal'} · desde {formatDay(exp.start)}</Text>
      <Text style={[s.text, { fontWeight: '700', fontSize: 17, marginTop: 2 }]}>{info.title}</Text>
      <Text style={[s.text, { marginTop: 4 }]}>Hipótesis: “{exp.hypothesis}”</Text>
      <Text style={[s.muted, { marginTop: 4 }]}>{current}</Text>
      <Text style={s.muted}>Mide: {info.metric}.</Text>
      {started && <ResultView r={r} kind={exp.kind} />}
      {!closing ? (
        <Button title="Cerrar experimento" onPress={() => setClosing(true)} style={{ marginTop: 10 }} />
      ) : (
        <View style={{ marginTop: 10 }}>
          <Text style={s.text}>¿Qué decidís? Queda registrado con el resultado de hoy.</Text>
          <View style={[s.row, { flexWrap: 'wrap', marginTop: 6 }]}>
            {(Object.keys(DECISION_LABEL) as ExperimentDecision[]).map((d) => (
              <Button key={d} title={DECISION_LABEL[d]} onPress={() => close(d)} />
            ))}
            <Button title="Cancelar" onPress={() => setClosing(false)} />
          </View>
        </View>
      )}
    </View>
  );
}

function NewExperiment({ template, now, baselineLeft, done }: { template: ExperimentTemplate; now: Date; baselineLeft: number; done: () => void }) {
  const { update } = useStore();
  const info = TEMPLATE_BY_ID[template];
  const [hyp, setHyp] = useState('');
  const ok = hyp.trim().length >= 5;
  const start = () => {
    if (!ok) return;
    update((st) => startExperiment(st, newExperiment(template, hyp, new Date(), newId())));
    done();
  };
  const preview = newExperiment(template, 'x', now, 'preview');

  return (
    <View style={[s.card, { borderColor: C.accent, borderWidth: 1 }]}>
      <Text style={[s.text, { fontWeight: '700', fontSize: 17 }]}>{info.title}</Text>
      <Text style={[s.text, { marginTop: 4 }]}>{info.question}</Text>
      <Text style={[s.muted, { marginTop: 6 }]}>Compara: {info.conditions[0]} contra {info.conditions[1]}.</Text>
      <Text style={s.muted}>Mide: {info.metric}.</Text>
      <Text style={s.muted}>
        {info.kind === 'por_hora'
          ? 'Cada hora se sortea si llega el aviso. Mínimo 2 a 3 semanas.'
          : `Semanas de a pares, con el orden sorteado. Empieza el ${formatDay(preview.start)}. Mínimo ${info.minPerArm} pares (${info.minPerArm * 2} semanas); para una conclusión firme, 6 pares.`}
      </Text>
      <Text style={[s.text, { marginTop: 10 }]}>Tu hipótesis, antes de ver datos:</Text>
      <TextInput
        value={hyp}
        onChangeText={setHyp}
        placeholder={info.defaultHypothesis}
        placeholderTextColor={C.muted}
        multiline
        style={{ borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 10, marginTop: 6, color: C.fg, minHeight: 60, textAlignVertical: 'top' }}
      />
      {baselineLeft > 0 && (
        <Text style={[s.muted, { color: C.warn, marginTop: 6 }]}>
          Faltan {baselineLeft} días de línea de base. Si empezás ahora, el efecto de la novedad se mezcla con el del experimento.
        </Text>
      )}
      <View style={[s.row, { marginTop: 10 }]}>
        <Button title={baselineLeft > 0 ? 'Empezar igual' : 'Empezar'} primary onPress={start} style={{ opacity: ok ? 1 : 0.4 }} />
        <Button title="Cancelar" onPress={done} />
      </View>
    </View>
  );
}

export function LabScreen({ now }: { now: Date }) {
  const { state } = useStore();
  const [picking, setPicking] = useState<ExperimentTemplate | null>(null);
  const [note, setNote] = useState('');
  const [exportMsg, setExportMsg] = useState('');
  const stats = logStats();
  const today = dayKey(now);
  const logStart = stats.firstTs ? dayKey(new Date(stats.firstTs)) : today;
  const baselineEnd = addDaysKey(logStart, BASELINE_DAYS);
  const baselineLeft = Math.max(0, Math.round((parseDayKey(baselineEnd).getTime() - parseDayKey(today).getTime()) / 86400_000));
  const experiments = state.experiments ?? [];
  const active = experiments.filter((e) => e.status === 'activo');
  const closed = experiments.filter((e) => e.status === 'cerrado');

  const doExport = async (what: 'log' | 'avisos' | 'snacks' | 'tablero') => {
    try {
      if (what === 'log') await shareFile('log', 'jsonl', eventsJsonl(allEvents()));
      if (what === 'avisos') await shareFile('avisos', 'csv', decisionPointsCsv(allEvents(['punto_decision', 'aviso_respuesta']), state.logs));
      if (what === 'snacks') await shareFile('snacks', 'csv', snacksCsv(state.logs));
      if (what === 'tablero') await shareFile('tablero', 'csv', boardCsv(state, now));
      setExportMsg('');
    } catch (e) {
      setExportMsg(`No se pudo exportar: ${String(e)}`);
    }
  };

  const saveNote = () => {
    if (!note.trim()) return;
    logEvent('nota', { texto: note.trim() });
    setNote('');
  };

  return (
    <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
      <Text style={s.h1}>Laboratorio</Text>
      <Text style={s.muted}>
        Vos sos el experimento. Se prueba solo lo que toca la motivación (aviso, mosaico), nunca la carga ni la progresión.
        Un experimento a la vez, por semanas.
      </Text>

      <View style={[s.card, { marginTop: 12 }]}>
        <Text style={s.text}>Log local: {stats.count} eventos desde el {formatDay(logStart)}.</Text>
        <Text style={s.muted}>
          {baselineLeft > 0 ? `Línea de base: faltan ${baselineLeft} de ${BASELINE_DAYS} días sin experimentos.` : 'Línea de base completa.'}
        </Text>
      </View>

      <Text style={s.h2}>En curso</Text>
      {active.length === 0 && <Text style={s.muted}>Ningún experimento activo.</Text>}
      {active.map((e) => (
        <ActiveCard key={e.id} exp={e} now={now} />
      ))}

      <Text style={s.h2}>Nuevo experimento</Text>
      {picking ? (
        <NewExperiment template={picking} now={now} baselineLeft={active.length === 0 && closed.length === 0 ? baselineLeft : 0} done={() => setPicking(null)} />
      ) : (
        OPEN_TEMPLATES().map((t) => {
          const busy = !!activeOfKind(state, t.kind);
          return (
            <View key={t.template} style={[s.card, s.between, busy && { opacity: 0.5 }]}>
              <View style={{ flex: 1 }}>
                <Text style={s.text}>{t.title}</Text>
                <Text style={s.muted}>{t.kind === 'por_hora' ? 'Por hora' : 'Semanal'}{busy ? ' · ya hay uno de este tipo en curso' : ''}</Text>
              </View>
              {!busy && <Button title="Ver" onPress={() => setPicking(t.template)} />}
            </View>
          );
        })
      )}

      {closed.length > 0 && <Text style={s.h2}>Cerrados</Text>}
      {closed.map((e) => (
        <View key={e.id} style={s.card}>
          <Text style={s.muted}>{formatDay(e.start)} → {e.end ? formatDay(e.end) : ''} · {e.decision ? DECISION_LABEL[e.decision] : ''}</Text>
          <Text style={[s.text, { fontWeight: '600' }]}>{TEMPLATE_BY_ID[e.template].title}</Text>
          <Text style={s.muted}>Hipótesis: “{e.hypothesis}”</Text>
          {e.result && <Text style={s.text}>{e.result}</Text>}
        </View>
      ))}

      <Text style={s.h2}>Cuaderno</Text>
      <TextInput
        value={note}
        onChangeText={setNote}
        placeholder="Algo que notaste (queda en el log con fecha y hora)"
        placeholderTextColor={C.muted}
        multiline
        style={{ borderWidth: 1, borderColor: C.line, backgroundColor: C.card, borderRadius: 10, padding: 10, color: C.fg, minHeight: 60, textAlignVertical: 'top' }}
      />
      <Button title="Guardar nota" onPress={saveNote} style={{ marginTop: 8, opacity: note.trim() ? 1 : 0.4 }} />

      <Text style={s.h2}>Exportar</Text>
      <View style={[s.row, { flexWrap: 'wrap' }]}>
        <Button title="Tablero (CSV)" onPress={() => doExport('tablero')} />
        <Button title="Log completo (JSONL)" onPress={() => doExport('log')} />
        <Button title="Avisos (CSV)" onPress={() => doExport('avisos')} />
        <Button title="Snacks (CSV)" onPress={() => doExport('snacks')} />
      </View>
      {exportMsg ? <Text style={[s.muted, { color: C.warn, marginTop: 6 }]}>{exportMsg}</Text> : null}
      <Text style={[s.muted, { marginTop: 8 }]}>
        Todo queda solo en este teléfono. Exportá una vez por semana a Drive como respaldo: si perdés el teléfono, se pierde el log.
      </Text>
    </ScrollView>
  );
}
