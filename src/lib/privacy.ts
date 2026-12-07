import {validate,type Input} from './engine.ts';
// Preserve only numerical inputs and request-local aliases. Never transmit user labels,
// persistent IDs, actual calendar dates or attendance history for rules-based coaching.
export function coachingPayload(raw:Input):Input{
 const input=validate(raw);
 return {budget:input.budget,missed:input.missed,subjects:input.subjects.map((s,i)=>({id:'s'+(i+1),name:'Subject '+(i+1),attended:s.attended,total:s.total,target:s.target})),tasks:input.tasks.map((t,i)=>({id:'t'+(i+1),title:'Task '+(i+1),days:t.days,minutes:t.minutes,priority:t.priority}))};
}
