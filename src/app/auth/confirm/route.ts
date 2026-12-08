import {NextResponse} from 'next/server';
import {serverAuth} from '../../../lib/supabase/server';
import {callbackType} from '../../../lib/auth-policy';
export async function GET(req:Request){
 const auth=await serverAuth();
 const params=new URL(req.url).searchParams,token=params.get('token_hash'),type=callbackType(params.get('type'));
 if(!auth)return new Response('Authentication unavailable',{status:503,headers:{'Cache-Control':'no-store'}});
 let path='/auth/login?status=failed';
 if(auth.config.emailEnabled&&token&&token.length<=2048&&type){
  const {data,error}=await auth.client.auth.verifyOtp({token_hash:token,type});
  if(!error&&data.user?.email_confirmed_at&&!data.user.is_anonymous)path=type==='recovery'?'/auth/update-password':'/account';
  else if(data.session)await auth.client.auth.signOut({scope:'local'});
 }
 const res=NextResponse.redirect(auth.config.site+path,303);
 res.headers.set('Cache-Control','private, no-store');
 return res;
}
