import {test} from 'node:test';
import assert from 'node:assert/strict';
import {authConfig,validEmail,validPassword,callbackType,allowedOrigin} from '../src/lib/auth-policy.ts';
const env={AUTH_ENABLED:'true',AUTH_SITE_URL:'https://campuspilot.example',SUPABASE_URL:'https://testproject.supabase.co',SUPABASE_PUBLISHABLE_KEY:'sb_publishable_test'};
test('auth is disabled by default and rejects missing configuration',()=>{
 assert.equal(authConfig({}),null);assert.equal(authConfig({...env,SUPABASE_URL:''}),null);
 assert.equal(authConfig({...env,SUPABASE_PUBLISHABLE_KEY:'sb_secret_test'}),null);
});
test('only exact trusted provider and app origins are accepted',()=>{
 assert.ok(authConfig(env));assert.equal(authConfig({...env,SUPABASE_URL:'https://testproject.supabase.co.evil.example'}),null);
 assert.equal(authConfig({...env,AUTH_SITE_URL:'https://campuspilot.example/path'}),null);
 assert.equal(authConfig({...env,AUTH_SITE_URL:'http://campuspilot.example'}),null);
 assert.equal(allowedOrigin('https://campuspilot.example',env.AUTH_SITE_URL),true);
 for(const x of [null,'https://evil.example','https://campuspilot.example.evil.example'])assert.equal(allowedOrigin(x,env.AUTH_SITE_URL),false);
});
test('email and password bounds, no role or arbitrary callback destinations',()=>{
 assert.equal(validEmail('student@example.test'),true);assert.equal(validEmail('bad'),false);assert.equal(validEmail('x'.repeat(300)+'@example.test'),false);
 assert.equal(validPassword('short',true),false);assert.equal(validPassword('synthetic-password',true),true);assert.equal(validPassword('x'.repeat(129),false),false);
 assert.equal(callbackType('email'),'email');assert.equal(callbackType('recovery'),'recovery');assert.equal(callbackType('invite'),null);assert.equal(callbackType('https://evil.example'),null);
});
test('email and Google actions require independent explicit flags',()=>{
 const c=authConfig(env)!;assert.equal(c.emailEnabled,false);assert.equal(c.googleEnabled,false);
 assert.equal(authConfig({...env,AUTH_EMAIL_ENABLED:'true',AUTH_GOOGLE_ENABLED:'true'})!.emailEnabled,true);
});
