import Link from 'next/link';
import {redirect} from 'next/navigation';
import {verifiedUser} from '../../lib/supabase/server';
import {logout} from '../auth/actions';
import '../auth/auth.css';
export const dynamic='force-dynamic';
export const metadata={title:'Your account',robots:{index:false,follow:false}};
export default async function Account({searchParams}:{searchParams:Promise<{status?:string}>}){
 const user=await verifiedUser();
 if(!user)redirect('/auth/login?status=failed');
 const {status}=await searchParams;
 return <main className="auth-shell"><section className="auth-card"><p className="eyebrow">VERIFIED ACCOUNT</p><h1>Your account</h1><p>Signed in as {user.email}</p>{status==='logout-failed'&&<p role="status">Sign-out could not be confirmed. Try again.</p>}<p>Your institutional membership determines campus access. Your personal workspace remains device-local; signing in does not import or synchronize records.</p><Link href="/campus" className="auth-primary">Open campus dashboard</Link><Link href="/workspace" className="auth-secondary">Open local workspace</Link><Link href="/auth/update-password">Change password</Link><form action={logout}><button type="submit" className="auth-primary">Sign out</button></form></section></main>
}
