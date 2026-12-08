import {test} from 'node:test';
import assert from 'node:assert/strict';
import {attendance,plan,type Input} from '../src/lib/engine.ts';
import {forecast} from '../src/lib/forecast.ts';
test('attendance recovery is sufficient and minimal over exhaustive bounded inputs',()=>{
 for(let c=0;c<=30;c++)for(let a=0;a<=c;a++)for(let t=1;t<=100;t++)for(const m of [0,1,2,10]){
  const result=attendance(a,c,t,m);
  const deficit=t*(c+m)-100*a;
  if(t===100&&deficit>0){assert.equal(result.recover,null);continue}
  const n=result.recover!;
  assert.ok(100*(a+n)>=t*(c+m+n));
  if(n>0)assert.ok(100*(a+n-1)<t*(c+m+n-1));
 }
});
test('attendance target must be an integer 1–100 and no lectures is unknown',()=>{
 assert.equal(attendance(0,0,75,0).percent,null);
 assert.equal(attendance(75,100,75,0).recover,0);
 for(const target of [0,101,74.99,NaN])assert.throws(()=>attendance(36,50,target,0));
 assert.equal(forecast(36,50,75,0,0).feasible,false);
 assert.equal(forecast(0,0,75,0,0).scenarioMeetsTarget,null);
});
test('maximum supported input conserves budget and applies all priority tie breaks',()=>{
 const x:Input={subjects:Array.from({length:20},(_,i)=>({id:'s'+i,name:'Subject '+i,attended:36,total:50,target:75})),tasks:Array.from({length:50},(_,i)=>({id:'t'+String(i).padStart(2,'0'),title:'Task '+i,days:i%5-2,priority:i%3+1,minutes:i%4*15+15})),budget:720,missed:10};
 const p=plan(x);
 assert.equal(p.schedule.length,50);
 assert.equal(p.risks.length,20);
 assert.equal(p.schedule.reduce((s,t)=>s+t.allocated,0)+p.unused,x.budget);
 assert.equal(p.schedule.reduce((s,t)=>s+t.minutes-t.allocated,0),p.remaining);
 for(let i=1;i<p.schedule.length;i++){const a=p.schedule[i-1],b=p.schedule[i];assert.ok((a.days-b.days||b.priority-a.priority||a.minutes-b.minutes||a.id.localeCompare(b.id))<=0)}
 assert.equal(plan({...x,budget:0}).schedule.reduce((s,t)=>s+t.allocated,0),0);
 assert.throws(()=>plan({...x,tasks:[...x.tasks,{...x.tasks[0],id:'extra'}]}));
});
