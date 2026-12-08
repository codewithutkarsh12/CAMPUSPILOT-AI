'use server';
import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {serverAuth} from '../../lib/supabase/server';
import {allowedOrigin,validEmail,validPassword} from '../../lib/auth-policy';
async function authorized(){
 const auth=await serverAuth();
 if(!auth||!allowedOrigin((await headers()).get('origin'),auth.config.site))redirect('/auth/login?status=unavailable');
 return auth;
}
export async function authenticate(form:FormData){
 const {config,client}=await authorized();
 const mode=form.get('mode');
 if(mode==='google'){
  if(!config.googleEnabled)redirect('/auth/login?status=unavailable');
  const {data,error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:config.site+'/auth/callback',skipBrowserRedirect:true}});
  if(error||!data.url)redirect('/auth/login?status=failed');
  const url=new URL(data.url);
  if(url.origin!==config.url||url.pathname!=='/auth/v1/authorize')redirect('/auth/login?status=failed');
  redirect(data.url);
 }
 const email=form.get('email'),password=form.get('password');
 if(!validEmail(email))redirect('/auth/login?status=invalid');
 if(mode==='recover'){
  if(!config.emailEnabled)redirect('/auth/login?status=unavailable');
  // Same response for known and unknown accounts; provider owns recovery tokens.
  await client.auth.resetPasswordForEmail(email,{redirectTo:config.site+'/auth/confirm'});
  redirect('/auth/login?status=check-email');
 }
 if(mode!=='login'&&mode!=='signup')redirect('/auth/login?status=invalid');
 if(!validPassword(password,mode==='signup'))redirect('/auth/login?status=invalid');
 if(mode==='signup'){
  if(!config.emailEnabled)redirect('/auth/login?status=unavailable');
  const {data}=await client.auth.signUp({email,password,options:{emailRedirectTo:config.site+'/auth/confirm'}});
  if(data.session)await client.auth.signOut({scope:'local'});
  redirect('/auth/login?status=check-email');
 }
 const {data,error}=await client.auth.signInWithPassword({email,password});
 if(error||!data.user?.email_confirmed_at||data.user.is_anonymous){
  if(data.session)await client.auth.signOut({scope:'local'});
  redirect('/auth/login?status=failed');
 }
 redirect('/account');
}
export async function updatePassword(form:FormData){
 const {client}=await authorized();
 const {data:{user},error}=await client.auth.getUser();
 if(error||!user?.email_confirmed_at||user.is_anonymous)redirect('/auth/login?status=failed');
 const password=form.get('password');
 if(!validPassword(password,true)||password!==form.get('confirmation'))redirect('/auth/update-password?status=invalid');
 const result=await client.auth.updateUser({password});
 if(result.error)redirect('/auth/update-password?status=failed');
 const signedOut=await client.auth.signOut({scope:'global'});
 if(signedOut.error)redirect('/account?status=logout-failed');
 redirect('/auth/login?status=password-updated');
}
export async function logout(){
 const {client}=await authorized();
 const result=await client.auth.signOut({scope:'local'});
 if(result.error)redirect('/account?status=logout-failed');
 redirect('/auth/login?status=signed-out');
}
