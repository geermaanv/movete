import { defaultState, setExerciseEnabled, applyWeekly } from '../src/logic/plan';
import { boardItems } from '../src/logic/board';
const now = new Date(2026, 11, 15, 10);
let s = setExerciseEnabled(defaultState(), 'remo_puerta', true, now);
console.log(s.exercises.remo_puerta, s.unlockLog, boardItems(s).filter(i=>i.kind==='ejercicio').map(i=>i.label));
s = setExerciseEnabled(s, 'remo_puerta', false, now);
console.log(s.exercises.remo_puerta, s.unlockLog.length);
