import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reportText} from '../src/lib/report.ts';
test('report preserves verified plan and demo disclosure',()=>{const r=reportText({subjects:[{id:'s',name:'Math',attended:36,total:50,target:75}],tasks:[{id:'t',title:'SQL',days:0,minutes:60,priority:2}],budget:30,missed:2},true);assert.match(r,/Illustrative demo records/);assert.match(r,/12 consecutive lectures/);assert.match(r,/30 of 60 minutes/);assert.match(r,/Unallocated workload: 30 minutes/);});
