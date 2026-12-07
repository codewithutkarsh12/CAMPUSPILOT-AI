import type {Subject} from './engine.ts';
import {validDate} from './calendar.ts';
export type Snapshot={date:string;attended:number;total:number};
export function validateHistory(v:unknown):Snapshot[]{
 if(!Array.isArray(v)||v.length>100)throw Error('Invalid history');
 return v.map(p=>{if(!p||typeof p!=='object'||Object.keys(p).length!==3||!Number.isInteger(p.total)||!Number.isInteger(p.attended)||p.total<0||p.total>10000||p.attended<0||p.attended>p.total)throw Error('Invalid attendance snapshot');return {date:validDate(p.date),attended:p.attended,total:p.total}});
}
export function recordHistory(s:Subject,change:Pick<Subject,'attended'|'total'>,date:string):Snapshot[]{
 const previous=s.history?.length?s.history:[{date,attended:s.attended,total:s.total}];
 const last=previous[previous.length-1];
 if(last.attended===change.attended&&last.total===change.total)return previous;
 return [...previous,{date,...change}].slice(-100);
}
export function trend(history:Snapshot[]){return history.filter(p=>p.total>0).map(p=>({...p,percent:100*p.attended/p.total}))}
