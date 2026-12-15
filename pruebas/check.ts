import { defaultState, suggestedAmount, blockForSlot, slotHours, applyWeekly, weekSummary, completeWeeksStreak, effectiveTarget, isReentry, evaluateExercise, newId } from '../src/logic/plan';
import { computeDiscoveries, weekDiscoveries } from '../src/logic/discoveries';
import { dayKey, mondayOf, addDays } from '../src/logic/dates';
import type { AppState } from '../src/logic/types';
const now = new Date(2026, 11, 15, 10, 30);
const today = dayKey(now);
let st: AppState = defaultState();
console.log('slots', slotHours(st.settings), 'blocks', slotHours(st.settings).map((_, i) => blockForSlot(st, i)));
console.log('reentry today?', isReentry(st, today), 'target sentadilla', effectiveTarget(st, today, 'sentadilla'));
// Simular que hoy está normal: agregar un log ayer
const y = dayKey(addDays(now, -1));
st.logs.push({ id: newId(), ts: now.getTime() - 86400000, date: y, slot: 1, block: 'piernas', sets: [{ exerciseId: 'sentadilla', amount: 11 }], canTalk: true, technique: 'limpia', effort: 'justo' });
console.log('target hoy', effectiveTarget(st, today, 'sentadilla'));
const piernasSlots = slotHours(st.settings).map((_, i) => i).filter(i => blockForSlot(st, i) === 'piernas');
console.log('piernas slots', piernasSlots, 'sugerido', piernasSlots.map(i => suggestedAmount(st, today, i, 'sentadilla')));
st.skipped.push({ date: today, slot: piernasSlots[0] });
console.log('tras saltar el primero, sugerido en el segundo:', suggestedAmount(st, today, piernasSlots[1], 'sentadilla'));
// Progresión: semana pasada 5 días con 21 limpias
const prevMon = addDays(mondayOf(now), -7);
const s2: AppState = { ...defaultState(), lastProgressionWeek: '2026-W50', logs: [] };
for (let i = 0; i < 5; i++) s2.logs.push({ id: newId(), ts: 0, date: dayKey(addDays(prevMon, i)), slot: 1, block: 'piernas', sets: [{ exerciseId: 'sentadilla', amount: 21 }], canTalk: true, technique: 'limpia', effort: 'justo' });
console.log('eval', evaluateExercise(s2.logs, 'sentadilla', 21, prevMon));
const s3 = applyWeekly(s2, now);
console.log('tras applyWeekly', s3.exercises.sentadilla.dailyTarget, s3.progression);
const bad = s2.logs.map((l, i) => i < 2 ? { ...l, canTalk: false } : l);
console.log('eval malo', evaluateExercise(bad, 'sentadilla', 21, prevMon));
// Semana y descubrimientos con historial Loop
const w = weekSummary(st, mondayOf(now), now);
console.log('semana', w.days, w.fulfilled, w.pieces, 'racha semanas', completeWeeksStreak(st, now));
const d = computeDiscoveries(st, now);
for (const x of d) console.log('-', x.id, '|', x.text);
const wd = weekDiscoveries(d, w.monday);
console.log('semanal:', wd.weekly?.id, 'piezas:', wd.pieces.map(p => p.id));
