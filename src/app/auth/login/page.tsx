import Link from 'next/link';
import {authConfig} from '../../../lib/auth-policy';
import {authenticate} from '../actions';
import '../auth.css';
export const dynamic='force-dynamic';
export const metadata={title:'Sign in',robots:{index:false,follow:false}};
const notices:Record<string,string>={failed:'Sign-in could not be completed. Check your details and try again.',invalid:'Check the email and password requirements.',unavailable:'This authentication option is not configured.', 'check-email':'If the request is eligible, check your email for the next step.', 'signed-out':'You have signed out.', 'password-updated':'Password updated. Sign in again.'};
export default async function Login({searchParams}:{searchParams:Promise<{mode?:string;status?:string}>}){
 const params=await searchParams,config=authConfig();
 const mode=params.mode==='signup'?'signup':params.mode==='recover'?'recover':'login';
 return <main className="auth-shell"><section className="auth-card"><Link href="/" className="auth-brand">CampusPilot AI</Link><p className="eyebrow">SECURE ACCOUNT / V7.1</p><h1>{mode==='signup'?'Create your account':mode==='recover'?'Recover your account':'Welcome to your campus.'}</h1><p>Personal academic planning remains available without an account.</p>{params.status&&Object.hasOwn(notices,params.status)&&<p className="notice" role="status">{notices[params.status]}</p>}{!config?<p role="status">Authentication is not configured. The existing demo remains available.</p>:<>
 {mode==='login'&&config.googleEnabled&&<form action={authenticate}><input type="hidden" name="mode" value="google"/><button type="submit" className="auth-secondary">Continue with Google</button></form>}
 {mode!=='login'&&!config.emailEnabled?<p role="status">Email verification and recovery are not enabled in this environment.</p>:<form action={authenticate} className="auth-form"><input type="hidden" name="mode" value={mode}/><label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required/></label>{mode!=='recover'&&<label>Password<input name="password" type="password" autoComplete={mode==='signup'?'new-password':'current-password'} minLength={mode==='signup'?12:1} maxLength={128} required/></label>}<button className="auth-primary" type="submit">{mode==='signup'?'Create account':mode==='recover'?'Request password reset':'Sign in'}</button></form>}
 <nav className="auth-links" aria-label="Account options">{mode!=='login'?<Link href="/auth/login">Back to sign in</Link>:config.emailEnabled?<><Link href="/auth/login?mode=signup">Create account</Link><Link href="/auth/login?mode=recover">Forgot password?</Link></>:null}</nav>
 </>}<Link href="/workspace" className="auth-secondary">Continue to local workspace</Link><small>Institutional access and cloud academic records are not part of this phase.</small></section></main>
}
