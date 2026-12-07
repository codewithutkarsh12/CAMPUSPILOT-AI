import {validate,plan} from '../../../lib/engine.ts';
import {advise} from '../../../lib/advice.ts';
export const runtime='nodejs';
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
let windowStart=0,requests=0;
export async function POST(req:Request){
 const origin=req.headers.get('origin');
 if(origin){try{const from=new URL(origin),host=req.headers.get('host')??new URL(req.url).host;if(from.host!==host||!['http:','https:'].includes(from.protocol)||req.headers.get('sec-fetch-site')==='cross-site')return reply({error:'Origin not allowed'},403)}catch{return reply({error:'Origin not allowed'},403)}}
 if(!req.headers.get('content-type')?.toLowerCase().startsWith('application/json'))return reply({error:'JSON required'},415);
 if(Number(req.headers.get('content-length'))>32768)return reply({error:'Request too large'},413);
 if(Date.now()-windowStart>60000){windowStart=Date.now();requests=0}
 if(++requests>60)return reply({error:'Please retry in a minute'},429);
 try{
  if(!req.body)return reply({error:'Missing body'},400);
  const reader=req.body.getReader();let size=0;const chunks:Uint8Array[]=[];
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>32768){await reader.cancel();return reply({error:'Request too large'},413)}chunks.push(value)}
  const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length}
  const data=validate(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)));
  return reply({plan:plan(data),advice:await advise(data)});
 }catch{return reply({error:'Check the academic inputs and try again.'},400)}
}
