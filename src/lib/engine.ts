import {validDate} from './calendar.ts';
import {validateHistory,type Snapshot} from './history.ts';
export type Subject={id:string;name:string;attended:number;total:number;target:number;history?:Snapshot[]};
export type Task={id:string;title:string;days:number;minutes:number;priority:number;dueDate?:string};
export type Input={subjects:Subject[];tasks:Task[];budget:number;missed:number};
const integer=(v:unknown,min:number,max:number):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>=min&&v<=max;
function object(v:unknown,keys:string[],optional:string[]=[]):Record<string,unknown>{
 if(!v||typeof v!=='object'||Array.isArray(v)||!Object.keys(v).every(k=>keys.includes(k)||optional.includes(k))||!keys.every(k=>Object.hasOwn(v,k)))throw Error('Invalid fields');
 return v as Record<string,unknown>;
}
function label(v:unknown,max:number):string{if(typeof v!=='string'||!v.trim()||v.length>max)throw Error('Invalid text');return v.trim()}
function num(v:unknown,min:number,max:number):number{if(!integer(v,min,max))throw Error('Invalid number');return v}
export function attendance(attended:number,total:number,target:number,missed:number){
 num(total,0,10000);num(attended,0,total);num(target,1,100);num(missed,0,100);
 const projected=total+missed, deficit=target*projected-100*attended;
 return {percent:total?100*attended/total:null,projected:projected?100*attended/projected:null,recover:deficit<=0?0:target===100?null:Math.ceil(deficit/(100-target))};
}
export function validate(v:unknown):Input{
 const x=object(v,['subjects','tasks','budget','missed']);
 if(!Array.isArray(x.subjects)||x.subjects.length>20||!Array.isArray(x.tasks)||x.tasks.length>50)throw Error('Too many records');
 const subjects=x.subjects.map(v=>{const s=object(v,['id','name','attended','total','target'],['history']);const total=num(s.total,0,10000);return {id:label(s.id,80),name:label(s.name,80),attended:num(s.attended,0,total),total,target:num(s.target,1,100),...(s.history===undefined?{}:{history:validateHistory(s.history)})}});
 const tasks=x.tasks.map(v=>{const t=object(v,['id','title','days','minutes','priority'],['dueDate']);return {id:label(t.id,80),title:label(t.title,120),days:num(t.days,-200000,200000),minutes:num(t.minutes,1,1440),priority:num(t.priority,1,3),...(t.dueDate===undefined?{}:{dueDate:validDate(t.dueDate)})}});
 for(const rows of [subjects,tasks])if(new Set(rows.map(r=>r.id)).size!==rows.length)throw Error('Duplicate IDs');
 return {subjects,tasks,budget:num(x.budget,0,720),missed:num(x.missed,0,100)};
}
export function plan(raw:Input){
 const x=validate(raw);let available=x.budget;
 const risks=x.subjects.map(s=>({...s,...attendance(s.attended,s.total,s.target,x.missed)}));
 const schedule=[...x.tasks].sort((a,b)=>a.days-b.days||b.priority-a.priority||a.minutes-b.minutes||a.id.localeCompare(b.id)).map(t=>{const allocated=Math.min(t.minutes,available);available-=allocated;return {...t,allocated}});
 const remaining=schedule.reduce((n,t)=>n+t.minutes-t.allocated,0);
 return {risks,schedule,remaining,unused:available};
}

type Result=ReturnType<typeof plan>;
export function fallback(p:Result){
 const atRisk=p.risks.some(s=>s.recover===null||(s.recover??0)>0);
 return [atRisk?'Protect attendance first: prioritize classes below their target.':p.risks.some(s=>s.projected===null)?'Record actual lectures before assessing unmeasured attendance.':'Review attendance regularly and maintain your target.',p.schedule.length?'Complete the highest-ranked deadline first.':'Add an assignment or exam to build a study plan.',p.remaining?'Your available time cannot cover all work. Reschedule or add study time.':'Your planned workload fits the available study time.'].join(' ');
}
