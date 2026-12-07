import {test} from 'node:test';
import assert from 'node:assert/strict';
import {POST} from '../src/app/api/plan/route.ts';
import {requestPolicy,createRequestGate,readBoundedJSON,RequestError,MAX_BODY} from '../src/lib/request-security.ts';
import {coachingPayload} from '../src/lib/privacy.ts';
const data={subjects:[{id:'private-id',name:'Private subject',attended:36,total:50,target:75,history:[{date:'2026-12-07',attended:36,total:50}]}],tasks:[{id:'private-task',title:'Private exam',days:1,minutes:60,priority:3,dueDate:'2026-12-08'}],budget:120,missed:0};
const req=(body:unknown,headers:Record<string,string>={'content-type':'application/json'})=>new Request('https://example.test/api/plan',{method:'POST',headers,body:JSON.stringify(body)});
const status=(code:number)=>(e:unknown)=>e instanceof RequestError&&e.status===code;
test('reject a non-JSON media type',async()=>assert.equal((await POST(req({}, {'content-type':'application/json-invalid'}))).status,415));
test('cross-site browser metadata is rejected even without Origin',async()=>assert.equal((await POST(req({}, {'content-type':'application/json','sec-fetch-site':'cross-site'}))).status,403));
test('exact JSON accepts charset and rejects unsupported encoding, length and origins',()=>{
 assert.doesNotThrow(()=>requestPolicy(req({}, {'content-type':'Application/JSON; charset=utf-8','origin':'https://example.test'})));
 for(const [headers,code] of [[{'content-encoding':'gzip'},415],[{'content-length':'invalid'},400],[{'content-length':String(MAX_BODY+1)},413],[{'origin':'https://example.test/path'},403],[{'origin':'null'},403]] as [Record<string,string>,number][]){
  assert.throws(()=>requestPolicy(req({}, {'content-type':'application/json',...headers})),status(code));
 }
});
test('request gate bounds concurrency and rate and releases idempotently',()=>{
 let now=0;const g=createRequestGate(3,1,100,()=>now);const release=g.acquire();assert.throws(()=>g.acquire(),status(503));release();release();g.acquire()();g.acquire()();assert.throws(()=>g.acquire(),status(429));now=100;g.acquire()();now=10;g.acquire()();
});
test('body reader rejects oversized and malformed bodies and enforces timeout',async()=>{
 await assert.rejects(readBoundedJSON(req({x:'a'.repeat(MAX_BODY)})),status(413));
 await assert.rejects(readBoundedJSON(new Request('https://example.test',{method:'POST',body:'{'})));
 await assert.rejects(readBoundedJSON(new Request('https://example.test',{method:'POST'})),status(400));
 const pending=new ReadableStream<Uint8Array>({start(){}});
 const request=new Request('https://example.test',{method:'POST',body:pending,...{duplex:'half'}});
 await assert.rejects(readBoundedJSON(request,20),status(408));
 assert.deepEqual(await readBoundedJSON(req({ok:true})),{ok:true});
});
test('coaching payload minimizes data and still calculates same recovery',async()=>{
 const clean=coachingPayload(data);const json=JSON.stringify(clean);
 for(const v of ['private-id','Private subject','private-task','Private exam','history','dueDate','2026-12'])assert.ok(!json.includes(v));
 const r=await POST(req(clean));assert.equal(r.status,200);assert.equal((await r.json()).plan.risks[0].recover,6);
 assert.equal((await POST(req(data))).status,400);
});
test('public endpoint remains rules-only even with provider environment flag',async()=>{
 const old=process.env.ENABLE_GEMINI;try{process.env.ENABLE_GEMINI='true';const r=await POST(req(coachingPayload(data)));assert.equal((await r.json()).advice.mode,'rules')}finally{if(old===undefined)delete process.env.ENABLE_GEMINI;else process.env.ENABLE_GEMINI=old}
});
