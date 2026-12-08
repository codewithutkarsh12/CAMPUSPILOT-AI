import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fallback,plan,type Input} from '../src/lib/engine.ts';
import {reportText} from '../src/lib/report.ts';
const unknown:Input={subjects:[{id:'s',name:'New course',attended:0,total:0,target:75}],tasks:[],budget:120,missed:0};
test('unknown attendance is not described as meeting a target',()=>{
 assert.match(fallback(plan(unknown)),/Record actual lectures/);
 assert.match(reportText(unknown,false),/recovery unknown/);
 assert.doesNotMatch(reportText(unknown,false),/0 consecutive lectures/);
});
test('actual risk still takes precedence over missing data',()=>{
 const mixed={...unknown,subjects:[...unknown.subjects,{id:'r',name:'Risk',attended:36,total:50,target:75}]};
 assert.match(fallback(plan(mixed)),/Protect attendance first/);
 assert.match(reportText({...unknown,missed:1},false),/consecutive lectures/);
});
