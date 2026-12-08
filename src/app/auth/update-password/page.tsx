import Link from 'next/link';
import {redirect} from 'next/navigation';
import {verifiedUser} from '../../../lib/supabase/server';
import {updatePassword} from '../actions';
import '../auth.css';
export const dynamic='force-dynamic';
export const metadata={title:'Update password',robots:{index:false,follow:false}};
export default async function Update({searchParams}:{searchParams:Promise<{status?:string}>}){
 if(!await verifiedUser())redirect('/auth/login?status=failed');
 const {status}=await searchParams;
 return <main className="auth-shell"><section className="auth-card"><h1>Update your password</h1>{status&&<p role="status" className="notice">Password update failed. Check that both entries match and contain at least 12 characters.</p>}<form action={updatePassword} className="auth-form"><label>New password<input type="password" name="password" autoComplete="new-password" minLength={12} maxLength={128} required/></label><label>Confirm password<input type="password" name="confirmation" autoComplete="new-password" minLength={12} maxLength={128} required/></label><button type="submit" className="auth-primary">Update password</button></form><Link href="/account">Back to account</Link></section></main>
}
