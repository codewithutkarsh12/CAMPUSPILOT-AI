import {createServerClient} from '@supabase/ssr';
import {NextResponse,type NextRequest} from 'next/server';
import {authConfig} from './lib/auth-policy';
export async function proxy(request:NextRequest){
 const config=authConfig();
 let response=NextResponse.next({request});
 if(config){
  const client=createServerClient(config.url,config.key,{
   cookieOptions:{httpOnly:true,sameSite:'lax',secure:config.site.startsWith('https:'),path:'/'},
   cookies:{getAll:()=>request.cookies.getAll(),setAll(values){
    for(const {name,value} of values)request.cookies.set(name,value);
    const updated=NextResponse.next({request});
    for(const c of response.cookies.getAll())updated.cookies.set(c);
    for(const {name,value,options} of values)updated.cookies.set(name,value,options);
    response=updated;
   }},global:{fetch:(input,init)=>fetch(input,{...init,cache:'no-store'})}
  });
  try{await client.auth.getUser()}catch{/* Protected pages independently fail closed. */}
 }
 response.headers.set('Cache-Control','private, no-store');
 return response;
}
export const config={matcher:['/account/:path*','/auth/update-password','/campus']};
