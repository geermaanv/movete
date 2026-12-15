import { LOOP_HISTORY } from '../src/data/loopHistory';
import { LOOP_HABITS } from '../src/data/loopHabits';
const base = Date.UTC(2025,0,1);
const enc = (ds: string[]) => ds.map(d => Math.round((Date.parse(d+'T00:00:00Z')-base)/86400000)).join(',');
const H = Object.fromEntries(LOOP_HABITS.map(h=>[h.id,h.days]));
const out = { sentadilla: enc(LOOP_HISTORY.sentadilla), malasana: enc(LOOP_HISTORY.malasana), lectura: enc(H.loop_26), pasos: enc(H.loop_28), sinpan: enc(H.loop_32) };
console.log(JSON.stringify(out));
