import {test} from 'node:test';
import assert from 'node:assert/strict';
import {POST} from '../src/app/api/plan/route.ts';
import {advise} from '../src/lib/advice.ts';
const data={subjects:[{id:'s1',name:'Math',attended:36,total:50,target:75}],tasks:[],budget:120,missed:0};
const req=(body:unknown,headers:Record<string,string>={'content-type':'application/json'})=>new Request('https://example.test/api/plan',{method:'POST',headers,body:JSON.stringify(body)});
test('API returns verified attendance and default rules',async()=>{const r=await POST(req(data));assert.equal(r.status,200);const j=await r.json();assert.equal(j.plan.risks[0].recover,6);assert.equal(j.advice.mode,'rules');assert.equal(r.headers.get('cache-control'),'no-store')});
test('invalid records return 400',async()=>assert.equal((await POST(req({...data,budget:-1}))).status,400));
test('cross origin is rejected',async()=>assert.equal((await POST(req(data,{'content-type':'application/json',origin:'https://other.test'}))).status,403));
test('wrong content type is rejected',async()=>assert.equal((await POST(req(data,{'content-type':'text/plain'}))).status,415));
test('oversized request rejected even without declared size',async()=>assert.equal((await POST(req({x:'x'.repeat(33000)}))).status,413));
test('AI disabled does not call network',async()=>{const r=await advise(data,async()=>{throw Error('unexpected network')});assert.equal(r.mode,'rules')});
test('malformed JSON rejected',async()=>assert.equal((await POST(new Request('https://example.test/api/plan',{method:'POST',headers:{'content-type':'application/json'},body:'{'}))).status,400));
test('AI output and failure are validated using mock provider',async()=>{const old=[process.env.ENABLE_GEMINI,process.env.GEMINI_API_KEY,process.env.GEMINI_MODEL];try{process.env.ENABLE_GEMINI='true';process.env.GEMINI_API_KEY='test-only';process.env.GEMINI_MODEL='gemini-test';const response=(explanation:string)=>new Response(JSON.stringify({candidates:[{content:{parts:[{text:JSON.stringify({explanation})}]}}]}));const good=await advise(data,async()=>response('Prioritize attendance.'));assert.equal(good.mode,'gemini');const bad=await advise(data,async()=>response('Attend 99 lectures.'));assert.equal(bad.mode,'rules');assert.equal((await advise(data,async()=>{throw Error('timeout')})).mode,'rules')}finally{for(const [i,k] of ['ENABLE_GEMINI','GEMINI_API_KEY','GEMINI_MODEL'].entries()){if(old[i]===undefined)delete process.env[k];else process.env[k]=old[i]}}});

test('proxied same-origin host accepted',async()=>assert.equal((await POST(req(data,{'content-type':'application/json',host:'public.example.test',origin:'https://public.example.test'}))).status,200));
