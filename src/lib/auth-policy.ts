type Env=Record<string,string|undefined>;
function origin(raw:string|undefined,provider=false):string|null{
 if(!raw)return null;
 try{
  const u=new URL(raw),local=['localhost','127.0.0.1','[::1]'].includes(u.hostname);
  if(u.username||u.password||u.search||u.hash||u.pathname!=='/')return null;
  if(u.protocol!=='https:'&&!(local&&u.protocol==='http:'))return null;
  if(provider&&!local&&!/^[a-z0-9-]+\.supabase\.co$/.test(u.hostname))return null;
  return u.origin;
 }catch{return null}
}
export function authConfig(env:Env=process.env){
 if(env.AUTH_ENABLED!=='true')return null;
 const site=origin(env.AUTH_SITE_URL),url=origin(env.SUPABASE_URL,true),key=env.SUPABASE_PUBLISHABLE_KEY;
 if(!site||!url||!key?.startsWith('sb_publishable_'))return null;
 return {site,url,key,emailEnabled:env.AUTH_EMAIL_ENABLED==='true',googleEnabled:env.AUTH_GOOGLE_ENABLED==='true'};
}
export function validEmail(value:unknown):value is string{return typeof value==='string'&&value.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)}
export function validPassword(value:unknown,creating=false):value is string{return typeof value==='string'&&value.length>=(creating?12:1)&&value.length<=128}
export function callbackType(value:string|null){return value==='email'||value==='recovery'?value:null}
export function allowedOrigin(value:string|null,site:string){return value!==null&&value===site}
