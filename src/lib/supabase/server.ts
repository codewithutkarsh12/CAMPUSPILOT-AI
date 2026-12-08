import {createServerClient} from '@supabase/ssr';
import {cookies} from 'next/headers';
import {authConfig} from '../auth-policy';
export async function serverAuth(readOnly=false){
 const config=authConfig();
 if(!config)return null;
 const store=await cookies();
 const client=createServerClient(config.url,config.key,{
  cookieOptions:{httpOnly:true,sameSite:'lax',secure:config.site.startsWith('https:'),path:'/'},
  cookies:{getAll:()=>store.getAll(),setAll(values){
   if(readOnly)return; // Session refresh on protected routes is handled by proxy.ts.
   for(const {name,value,options} of values)store.set(name,value,options);
  }},
  global:{fetch:(input,init)=>fetch(input,{...init,cache:'no-store'})}
 });
 return {config,client};
}
export async function verifiedUser(){
 const auth=await serverAuth(true);
 if(!auth)return null;
 try{
  const {data:{user},error}=await auth.client.auth.getUser();
  return !error&&user?.email_confirmed_at&&!user.is_anonymous?user:null;
 }catch{return null}
}
