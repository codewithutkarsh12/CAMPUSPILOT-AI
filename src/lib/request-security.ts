export const MAX_BODY=32768;
export class RequestError extends Error{
 constructor(publicStatus:number,message:string){super(message);this.status=publicStatus}
 readonly status:number;
}
export function requestPolicy(req:Request){
 if(req.headers.get('sec-fetch-site')==='cross-site')throw new RequestError(403,'Origin not allowed');
 const origin=req.headers.get('origin');
 if(origin){try{
  const from=new URL(origin),host=req.headers.get('host')??new URL(req.url).host;
  if(from.origin!==origin||from.host!==host||!['http:','https:'].includes(from.protocol))throw Error();
 }catch{throw new RequestError(403,'Origin not allowed')}}
 if(req.headers.get('content-type')?.split(';',1)[0].trim().toLowerCase()!=='application/json')throw new RequestError(415,'JSON required');
 const encoding=req.headers.get('content-encoding');
 if(encoding&&encoding.trim().toLowerCase()!=='identity')throw new RequestError(415,'Unsupported content encoding');
 const length=req.headers.get('content-length');
 if(length!==null){if(!/^\d+$/.test(length))throw new RequestError(400,'Invalid content length');if(Number(length)>MAX_BODY)throw new RequestError(413,'Request too large')}
}
export function createRequestGate(limit=60,concurrency=8,windowMs=60000,clock=Date.now){
 let start=clock(),count=0,active=0;
 return {acquire(){
  const now=clock();if(now<start||now-start>=windowMs){start=now;count=0}
  if(count>=limit)throw new RequestError(429,'Please retry in a minute');
  if(active>=concurrency)throw new RequestError(503,'Server busy; retry shortly');
  count++;active++;let released=false;
  return ()=>{if(!released){released=true;active--}}
 }};
}
export async function readBoundedJSON(req:Request,timeoutMs=5000):Promise<unknown>{
 if(!req.body)throw new RequestError(400,'Missing body');
 const reader=req.body.getReader();
 let timer:ReturnType<typeof setTimeout>|undefined;
 let complete=false;
 const read=async()=>{
  let size=0;const bytes=new Uint8Array(MAX_BODY);
  while(true){const {done,value}=await reader.read();if(done)break;
   if(size+value.byteLength>MAX_BODY)throw new RequestError(413,'Request too large');
   bytes.set(value,size);size+=value.byteLength;
  }
  complete=true;
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,size))) as unknown;
 };
 try{return await Promise.race([read(),new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(new RequestError(408,'Request timed out')),timeoutMs)})])}
 finally{
  if(timer!==undefined)clearTimeout(timer);
  // Cancel incomplete streams without waiting for an upstream cancel handler.
  // Always release our reader, including on timeouts and transport failures.
  try{if(!complete)void reader.cancel().catch(()=>{})}
  finally{reader.releaseLock()}
 }
}
