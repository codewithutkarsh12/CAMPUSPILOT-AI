import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MAX_BODY,readBoundedJSON,RequestError,requestPolicy,createRequestGate} from '../src/lib/request-security.ts';
const code=(status:number)=>(e:unknown)=>e instanceof RequestError&&e.status===status;
const request=(stream:ReadableStream<Uint8Array>)=>new Request('https://example.test/api/plan',{method:'POST',body:stream,...{duplex:'half'}});
const bytes=(text:string)=>new TextEncoder().encode(text);
test('timeout cancels stalled body and releases reader without waiting on upstream cancellation',async()=>{
 let cancelled=0;const req=request(new ReadableStream({cancel(){cancelled++;return new Promise<void>(()=>{})}}));
 await assert.rejects(readBoundedJSON(req,10),code(408));
 assert.equal(cancelled,1);assert.equal(req.body?.locked,false);
});
test('oversized chunk cancels body and releases reader',async()=>{
 let cancelled=0;const req=request(new ReadableStream({start(c){c.enqueue(new Uint8Array(MAX_BODY+1))},cancel(){cancelled++}}));
 await assert.rejects(readBoundedJSON(req),code(413));assert.equal(cancelled,1);assert.equal(req.body?.locked,false);
});
test('stream failure releases reader and reports the original error',async()=>{
 const req=request(new ReadableStream({start(c){c.error(new Error('stream failure'))}}));
 await assert.rejects(readBoundedJSON(req),/stream failure/);assert.equal(req.body?.locked,false);
});
test('exact limit accepts split valid UTF-8; extra byte rejects',async()=>{
 const text='"'+ 'a'.repeat(MAX_BODY-4)+'é"';const b=bytes(text);assert.equal(b.length,MAX_BODY);
 const req=request(new ReadableStream({start(c){c.enqueue(b.subarray(0,b.length-2));c.enqueue(b.subarray(b.length-2));c.close()}}));
 assert.equal(await readBoundedJSON(req),JSON.parse(text));assert.equal(req.body?.locked,false);
 const tooLong=request(new ReadableStream({start(c){c.enqueue(b);c.enqueue(bytes(' '));c.close()}}));
 await assert.rejects(readBoundedJSON(tooLong),code(413));assert.equal(tooLong.body?.locked,false);
});
test('invalid UTF-8 and malformed JSON release reader',async()=>{
 for(const b of [new Uint8Array([34,255,34]),bytes('{')]){const req=request(new ReadableStream({start(c){c.enqueue(b);c.close()}}));await assert.rejects(readBoundedJSON(req));assert.equal(req.body?.locked,false)}
});
test('request policy preserves same-origin browser and proxy behavior',()=>{
 const req=(headers:Record<string,string>)=>new Request('https://internal.test',{method:'POST',headers:{'content-type':'application/json',...headers},body:'{}'});
 assert.doesNotThrow(()=>requestPolicy(req({host:'public.test',origin:'https://public.test','sec-fetch-site':'same-origin','content-encoding':'identity','content-length':'2'})));
 assert.throws(()=>requestPolicy(req({origin:'https://evil.test'})),code(403));
 assert.throws(()=>requestPolicy(req({'content-type':'application/json-invalid'})),code(415));
 assert.throws(()=>requestPolicy(req({'content-length':'-1'})),code(400));
 assert.throws(()=>requestPolicy(req({'content-length':String(MAX_BODY+1)})),code(413));
 assert.throws(()=>requestPolicy(req({'content-encoding':'gzip'})),code(415));
 assert.throws(()=>requestPolicy(req({'sec-fetch-site':'cross-site'})),code(403));
});
test('gate can release twice safely and admits after a window rollover',()=>{
 let now=0;const g=createRequestGate(2,1,100,()=>now);const release=g.acquire();assert.throws(()=>g.acquire(),code(503));release();release();g.acquire()();assert.throws(()=>g.acquire(),code(429));now=100;g.acquire()();now=1;g.acquire()();
});
test('missing request body rejects without allocating a reader',async()=>{
 await assert.rejects(readBoundedJSON(new Request('https://example.test/api/plan',{method:'POST'})),code(400));
});
test('upstream cancellation rejection does not mask timeout or leave lock held',async()=>{
 const req=request(new ReadableStream({cancel(){return Promise.reject(new Error('cancel failed'))}}));
 await assert.rejects(readBoundedJSON(req,10),code(408));assert.equal(req.body?.locked,false);
});
