import {NextResponse} from 'next/server';
import {serverAuth} from '../../../lib/supabase/server';
export async function GET(req:Request){
 const auth=await serverAuth();
 const code=new URL(req.url).searchParams.get('code');
 if(!auth)return new Response('Authentication unavailable',{status:503,headers:{'Cache-Control':'no-store'}});
 let path='/auth/login?status=failed';
 if(auth.config.googleEnabled&&code&&code.length<=2048){
  const {data,error}=await auth.client.auth.exchangeCodeForSession(code);
  if(!error&&data.user?.email_confirmed_at&&!data.user.is_anonymous)path='/account';
  else if(data.session)await auth.client.auth.signOut({scope:'local'});
 }
 const res=NextResponse.redirect(auth.config.site+path,303);
 res.headers.set('Cache-Control','private, no-store');
 return res;
}
