import {validate,plan,fallback} from '../../../lib/engine.ts';
import {requestPolicy,createRequestGate,readBoundedJSON,RequestError} from '../../../lib/request-security.ts';
export const runtime='nodejs';
export const maxDuration=10;
const gate=createRequestGate();
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','Cross-Origin-Resource-Policy':'same-origin','X-Content-Type-Options':'nosniff',...(status===429?{'Retry-After':'60'}:status===503?{'Retry-After':'2'}:{})}});
export async function POST(req:Request){
 let release:(()=>void)|undefined;
 try{
  requestPolicy(req);
  release=gate.acquire();
  const data=validate(await readBoundedJSON(req));
  if(data.subjects.some(s=>s.history!==undefined)||data.tasks.some(t=>t.dueDate!==undefined))throw new RequestError(400,'Use only current planning values');
  const result=plan(data);
  // Release policy: no external model calls until separately authorized.
  return reply({plan:result,advice:{mode:'rules',explanation:fallback(result)}});
 }catch(e){return e instanceof RequestError?reply({error:e.message},e.status):reply({error:'Check the academic inputs and try again.'},400)}
 finally{release?.()}
}
