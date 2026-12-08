import {performance} from 'node:perf_hooks';
import {plan,attendance,type Input,type Task} from '../src/lib/engine.ts';
import {forecast} from '../src/lib/forecast.ts';
const input:Input={subjects:Array.from({length:20},(_,i)=>({id:'s'+i,name:'Subject '+i,attended:80,total:100,target:75,history:Array.from({length:100},(_,j)=>({date:'2026-12-01',attended:Math.floor(j*.8),total:j+1}))})),tasks:Array.from({length:50},(_,i)=>({id:'t'+i,title:'Task '+i,days:i%10-3,priority:i%3+1,minutes:15+i%8*15})),budget:720,missed:10};
function measure(fn:()=>unknown,iterations:number){
 for(let i=0;i<100;i++)fn();
 const values=[];for(let i=0;i<iterations;i++){const start=performance.now();fn();values.push(performance.now()-start)}
 values.sort((a,b)=>a-b);return {iterations,medianMs:+values[Math.floor(iterations/2)].toFixed(4),p95Ms:+values[Math.ceil(iterations*.95)-1].toFixed(4)};
}
console.log(JSON.stringify({maxInput:{subjects:20,tasks:50,snapshots:2000,budget:720},plan:measure(()=>plan(input),1000),attendance:measure(()=>attendance(9000,10000,95,100),10000),forecast:measure(()=>forecast(9000,10000,95,500,100),10000)},null,2));
const workloads=[
 {name:'urgent long task vs short later tasks',budget:120,tasks:[{days:-1,priority:3,minutes:120},{days:3,priority:1,minutes:30},{days:4,priority:1,minutes:30},{days:5,priority:2,minutes:30}]},
 {name:'competing urgent priorities',budget:90,tasks:[{days:0,priority:2,minutes:60},{days:0,priority:3,minutes:60},{days:3,priority:3,minutes:30},{days:0,priority:1,minutes:15}]},
 {name:'mixed backlog',budget:180,tasks:[{days:-2,priority:1,minutes:80},{days:1,priority:3,minutes:120},{days:4,priority:3,minutes:60},{days:0,priority:2,minutes:30},{days:2,priority:1,minutes:20}]}
];
const strategies:{name:string;compare:(a:Task,b:Task)=>number}[]=[{name:'shortest effort first',compare:(a,b)=>a.minutes-b.minutes||a.days-b.days},{name:'highest priority first',compare:(a,b)=>b.priority-a.priority||a.days-b.days||a.minutes-b.minutes}];
for(const w of workloads){
 const tasks=w.tasks.map((t,i)=>({...t,id:'t'+i,title:'Task '+i}));
 const summarize=(rows:(Task&{allocated:number})[])=>({completed:rows.filter(t=>t.allocated===t.minutes).length,highPriorityCompleted:rows.filter(t=>t.priority===3&&t.allocated===t.minutes).length,urgentMinutes:rows.filter(t=>t.days<=0).reduce((s,t)=>s+t.allocated,0),allocated:rows.reduce((s,t)=>s+t.allocated,0)});
 const results=[{strategy:'existing deadline-first',...summarize(plan({subjects:[],tasks,budget:w.budget,missed:0}).schedule)}];
 for(const strategy of strategies){let left=w.budget;results.push({strategy:strategy.name,...summarize([...tasks].sort(strategy.compare).map(t=>{const allocated=Math.min(t.minutes,left);left-=allocated;return {...t,allocated}}))})}
 console.log(JSON.stringify({fixture:w.name,budget:w.budget,results}));
}
