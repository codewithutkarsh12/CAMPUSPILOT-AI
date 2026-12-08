// Local HTTP provider fixture only. Never contacts Supabase, Google or an SMTP server.
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {chromium,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const app='http://127.0.0.1:3000', provider='http://127.0.0.1:54321';
const password='Synthetic-account-password-123',email='student@example.test';
const user={id:'9fb1543a-bb44-4dfb-846b-00c17519d810',aud:'authenticated',role:'authenticated',email,email_confirmed_at:'2026-01-01T00:00:00Z',app_metadata:{provider:'email'},user_metadata:{role:'admin'},created_at:'2026-01-01T00:00:00Z',is_anonymous:false};
const now=Math.floor(Date.now()/1000),enc=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
const jwt=enc({alg:'HS256',typ:'JWT'})+'.'+enc({sub:user.id,exp:now+3600,iat:now,aud:'authenticated',role:'authenticated'})+'.'+Buffer.alloc(32,42).toString('base64url');
const session={access_token:jwt,refresh_token:'synthetic-refresh-only',token_type:'bearer',expires_in:3600,expires_at:now+3600,user};
const tenant='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
let liveRole='student',membershipActive=true;
let challenge='',signupCalls=0,recoveryCalls=0,updateCalls=0,logoutCalls=0;
const used=new Set();
const fixture=createServer(async(req,res)=>{
 const url=new URL(req.url,provider),path=url.pathname;
 let raw='';for await(const c of req)raw+=c;
 let body={};try{body=JSON.parse(raw||'{}')}catch{}
 const reply=(status,value)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(value))};
 const authorized=req.headers.authorization==='Bearer '+jwt;
 if(path.startsWith('/rest/v1/')){
  if(!authorized)return reply(401,{message:'Invalid token'});
  if(path==='/rest/v1/memberships'){
   const own=url.searchParams.get('user_id')==='eq.'+user.id, active=url.searchParams.get('active')==='eq.true';
   if(!own)return reply(403,{message:'Scope required'});
   const rows=membershipActive?[{institution_id:tenant,role:liveRole,active:true}]:[];
   if(url.searchParams.has('institution_id'))return reply(200,rows[0]??null);
   return reply(200,rows);
  }
  if(path==='/rest/v1/institutions')return reply(200,[{id:tenant,name:'Synthetic institution'}]);
  if(url.searchParams.get('institution_id')!=='eq.'+tenant)return reply(403,{message:'Tenant scope required'});
  if(path==='/rest/v1/classes')return reply(200,[{id:'class-a',name:'Software Engineering'}]);
  if(path==='/rest/v1/attendance_summary'){
   const row={institution_id:tenant,class_id:'class-a',enrollment_id:'enrollment-a',user_id:user.id,student_name:'Synthetic learner',email:'student@example.test',target:75,recorded_sessions:50,conducted_sessions:50,attended_sessions:36,unrecorded_sessions:0,attendance_percent:72,status:'below_target'};
   if(liveRole==='student'&&url.searchParams.get('user_id')!=='eq.'+user.id)return reply(403,{message:'Own scope required'});
   return reply(200,liveRole==='student'?[row]:[row,{...row,enrollment_id:'enrollment-b',user_id:null,student_name:'Synthetic peer',email:'peer@example.test'}]);
  }
  return reply(404,{message:'Unexpected REST path'});
 }
 if(path==='/auth/v1/token'){
  const type=url.searchParams.get('grant_type');
  if(type==='password'&&body.email===email&&body.password===password)return reply(200,session);
  if(type==='pkce'&&body.auth_code==='synthetic-code'&&body.code_verifier&&createHash('sha256').update(body.code_verifier).digest('base64url')===challenge)return reply(200,session);
  return reply(400,{code:'invalid_credentials',msg:'Invalid credentials'});
 }
 if(path==='/auth/v1/user'&&req.method==='GET')return authorized?reply(200,user):reply(401,{code:'bad_jwt',msg:'Invalid token'});
 if(path==='/auth/v1/user'&&req.method==='PUT'&&authorized){updateCalls++;return reply(200,user)}
 if(path==='/auth/v1/logout'&&authorized){logoutCalls++;res.writeHead(204);return res.end()}
 if(path==='/auth/v1/signup'){signupCalls++;return reply(200,{...user,email:body.email,email_confirmed_at:null,identities:[]})}
 if(path==='/auth/v1/recover'){recoveryCalls++;return reply(200,{})}
 if(path==='/auth/v1/verify'){
  const token=body.token_hash;
  if(!used.has(token)&&((token==='fixture-email'&&body.type==='email')||(token==='fixture-recovery'&&body.type==='recovery'))){used.add(token);return reply(200,session)}
  return reply(400,{code:'otp_expired',msg:'Invalid or expired token'});
 }
 if(path==='/auth/v1/authorize'&&url.searchParams.get('provider')==='google'){challenge=url.searchParams.get('code_challenge')||'';res.writeHead(200,{'Content-Type':'text/plain'});return res.end('Synthetic OAuth provider')}
 return reply(404,{msg:'Unknown fixture operation'});
});
await new Promise(resolve=>fixture.listen(54321,'127.0.0.1',resolve));
const child=spawn('npm',['start','--','--hostname','127.0.0.1'],{env:{...process.env,AUTH_ENABLED:'true',CAMPUS_ENABLED:'true',AUTH_SITE_URL:app,SUPABASE_URL:provider,SUPABASE_PUBLISHABLE_KEY:'sb_publishable_fixture_only',AUTH_EMAIL_ENABLED:'true',AUTH_GOOGLE_ENABLED:'true'},stdio:'ignore',detached:true});
let browser;
try{
 for(let i=0;i<50;i++){try{if((await fetch(app+'/auth/login')).ok)break}catch{}await new Promise(r=>setTimeout(r,200))}
 browser=await chromium.launch({args:['--no-sandbox']});
 const ctx=await browser.newContext({viewport:{width:390,height:844}}),page=await ctx.newPage();
 await page.goto(app+'/account');await expect(page).toHaveURL(/auth\/login/);await page.goto(app+'/auth/login');
 await page.getByLabel('Email',{exact:true}).fill(email);await page.getByLabel('Password',{exact:true}).fill('wrong');
 await page.getByRole('button',{name:'Sign in',exact:true}).click();await expect(page.getByRole('status')).toContainText('could not be completed');await page.goto(app+'/auth/login');
 await page.getByLabel('Email',{exact:true}).fill(email);await page.getByLabel('Password',{exact:true}).fill(password);
 await page.getByRole('button',{name:'Sign in',exact:true}).click();await expect(page.getByRole('heading',{name:'Your account'})).toBeVisible();
 await expect(page.getByText('Signed in as '+email)).toBeVisible();
 await expect(page.getByText('Your institutional membership determines campus access.',{exact:false})).toBeVisible();
 const cookies=await ctx.cookies();const authCookies=cookies.filter(c=>c.name.includes('auth-token'));assert.ok(authCookies.length);assert.ok(authCookies.every(c=>c.httpOnly&&c.sameSite==='Lax'));
 await page.reload();await expect(page.getByRole('heading',{name:'Your account'})).toBeVisible();
 await page.getByRole('button',{name:'Sign out'}).click();await expect(page.getByRole('status')).toHaveText('You have signed out.');
 await page.goto(app+'/account');await expect(page).toHaveURL(/auth\/login/);
 console.log('PASS password sign-in, invalid credentials, verified server session, HttpOnly/Lax cookies and logout');
 await page.getByRole('link',{name:'Create account'}).click();await page.getByLabel('Email',{exact:true}).fill('new@example.test');await page.getByLabel('Password',{exact:true}).fill(password);await page.getByRole('button',{name:'Create account'}).click();await expect(page.getByRole('status')).toContainText('check your email');assert.equal(signupCalls,1);
 await page.goto(app+'/auth/confirm?token_hash=fixture-email&type=email&next=https://evil.example');await expect(page).toHaveURL(app+'/account');
 await page.getByRole('button',{name:'Sign out'}).click();
 await page.goto(app+'/auth/confirm?token_hash=fixture-email&type=email');await expect(page).toHaveURL(/status=failed/);
 console.log('PASS synthetic signup, verification, token replay rejection and fixed redirect');
 await page.getByRole('link',{name:'Forgot password?'}).click();await page.getByLabel('Email',{exact:true}).fill(email);await page.getByRole('button',{name:'Request password reset'}).click();await expect(page.getByRole('status')).toContainText('check your email');assert.equal(recoveryCalls,1);
 await page.goto(app+'/auth/confirm?token_hash=fixture-recovery&type=recovery');await expect(page.getByRole('heading',{name:'Update your password'})).toBeVisible();await page.getByLabel('New password',{exact:true}).fill(password);await page.getByLabel('Confirm password',{exact:true}).fill(password);await page.getByRole('button',{name:'Update password'}).click();await expect(page.getByRole('status')).toHaveText('Password updated. Sign in again.');assert.equal(updateCalls,1);assert.ok(logoutCalls>=3);
 console.log('PASS synthetic recovery, password update and sign-out');
 await page.getByRole('button',{name:'Continue with Google'}).click();await expect(page).toHaveURL(/127\.0\.0\.1:54321\/auth\/v1\/authorize/);assert.ok(challenge);
 await page.goto(app+'/auth/callback?code=synthetic-code&next=https://evil.example');await expect(page).toHaveURL(app+'/account');
 console.log('PASS OAuth initiation and PKCE verifier exchange against local fixture only');
 await page.goto(app+'/campus?role=admin');await expect(page.getByRole('heading',{name:'Student dashboard.'})).toBeVisible();
 await expect(page.locator('.campus-record')).toHaveCount(1);await expect(page.locator('.campus-email')).toHaveCount(0);
 await page.goto(app+'/campus?institution=ffffffff-ffff-4fff-8fff-ffffffffffff');await expect(page.getByRole('status')).toContainText('No active membership');
 liveRole='faculty';await page.goto(app+'/campus');await expect(page.getByRole('heading',{name:'Faculty dashboard.'})).toBeVisible();await expect(page.locator('.campus-record')).toHaveCount(2);
 liveRole='admin';await page.goto(app+'/campus');await expect(page.getByRole('heading',{name:'Administrator dashboard.'})).toBeVisible();
 membershipActive=false;await page.reload();await expect(page.getByRole('status')).toContainText('No active membership');
 console.log('PASS authenticated dashboard queries, server-owned role, forged institution denied, student privacy and live membership revocation (fixture)');
 await page.goto(app+'/account');

 await page.getByRole('button',{name:'Sign out'}).click();await page.goto(app+'/auth/login');
 const a=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();assert.deepEqual(a.violations.map(v=>v.id),[]);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 console.log('PASS mobile login axe and overflow');
 await ctx.close();
}finally{await browser?.close();try{process.kill(-child.pid,'SIGTERM')}catch{}fixture.close()}
