import { EXERCISES } from '../src/data/exercises';
import { LOOP_HISTORY } from '../src/data/loopHistory';
import { LOOP_HABITS } from '../src/data/loopHabits';
console.log(JSON.stringify(EXERCISES.map(e=>({id:e.id,name:e.name,block:e.block,unit:e.unit,t:e.initialDailyTarget,cap:e.perSetCap,how:e.howTo,br:e.breathing,tech:e.technique}))));
console.log(JSON.stringify(Object.fromEntries(Object.entries(LOOP_HISTORY).map(([k,v])=>[k,v.length]))));
console.log(JSON.stringify(LOOP_HABITS.map(h=>({id:h.id,name:h.name,kind:h.kind,n:h.days.length,last:h.days[h.days.length-1],archived:h.archived}))));
