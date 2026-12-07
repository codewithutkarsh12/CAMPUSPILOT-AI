import {test} from 'node:test';
import assert from 'node:assert/strict';
import {forecast} from '../src/lib/forecast.ts';
test('36/50 with ten remaining classes cannot reach 75% after two misses',()=>{const f=forecast(36,50,75,10,2);assert.equal(f.minimumAttend,9);assert.equal(f.maxAbsences,1);assert.equal(f.feasible,true);assert.equal(f.scenarioMeetsTarget,false);assert.equal(f.shortfall,1)});
test('four remaining classes cannot recover 36/50',()=>{const f=forecast(36,50,75,4,0);assert.equal(f.feasible,false);assert.equal(f.minimumAttend,5);assert.equal(f.maxAbsences,null);assert.equal(f.shortfall,1)});
test('100 percent target after historical absence is impossible',()=>assert.equal(forecast(9,10,100,100,0).feasible,false));
test('no recorded or future lectures is unknown',()=>assert.equal(forecast(0,0,75,0,0).scenarioMeetsTarget,null));
test('invalid scenario rejects excessive or fractional misses',()=>{assert.throws(()=>forecast(36,50,75,10,11));assert.throws(()=>forecast(36,50,75,10,1.5));assert.throws(()=>forecast(36,50,75,-1,0))});
test('exact threshold and safe absences match exhaustive small cases',()=>{for(let t=0;t<=15;t++)for(let a=0;a<=t;a++)for(let r=0;r<=12;r++)for(const target of [1,50,75,85,100]){if(!t&&!r)continue;const f=forecast(a,t,target,r,0);const options=Array.from({length:r+1},(_,i)=>i).filter(i=>100*(a+i)>=target*(t+r));assert.equal(f.feasible,options.length>0);assert.equal(f.maxAbsences,options.length?r-options[0]:null);for(let m=0;m<=r;m++){const q=forecast(a,t,target,r,m);assert.equal(q.scenarioMeetsTarget,100*(a+r-m)>=target*(t+r))}}});
