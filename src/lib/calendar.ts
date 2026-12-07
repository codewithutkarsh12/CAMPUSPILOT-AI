import type {Task} from './engine.ts';
const DAY=86400000;
function ordinal(s:string):number{
 if(!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Invalid calendar date');
 const d=new Date(s+'T00:00:00Z');
 if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==s||d.getUTCFullYear()<1900||d.getUTCFullYear()>2199)throw Error('Invalid calendar date');
 return d.getTime()/DAY;
}
export function localDate(now=new Date()){return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-')}
export function addDays(date:string,days:number){if(!Number.isInteger(days))throw Error('Invalid offset');return new Date((ordinal(date)+days)*DAY).toISOString().slice(0,10)}
export function daysBetween(from:string,to:string){return ordinal(to)-ordinal(from)}
export function syncDates(tasks:Task[],today:string){return tasks.map(t=>{const dueDate=t.dueDate??addDays(today,t.days);return {...t,dueDate,days:daysBetween(today,dueDate)}})}
export function monthDays(date:string){const first=date.slice(0,7)+'-01',weekday=new Date(ordinal(first)*DAY).getUTCDay();const start=addDays(first,-((weekday+6)%7));return Array.from({length:42},(_,i)=>addDays(start,i))}
export function shiftMonth(date:string,delta:number){const d=new Date(ordinal(date.slice(0,7)+'-01')*DAY);d.setUTCMonth(d.getUTCMonth()+delta);return d.toISOString().slice(0,10)}
export function displayDate(date:string){return new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(ordinal(date)*DAY))}
export function validDate(v:unknown):string{if(typeof v!=='string')throw Error('Invalid date');ordinal(v);return v}
