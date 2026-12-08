import Link from 'next/link';
import CampusDashboard from './dashboard';
import {loadCampus} from '../../lib/campus-server';
import './campus.css';
export const dynamic='force-dynamic';
export const metadata={title:'Campus dashboard',robots:{index:false,follow:false}};
export default async function Campus({searchParams}:{searchParams:Promise<{institution?:string|string[]}>}){
 const p=await searchParams;
 const requested=typeof p.institution==='string'?p.institution:Array.isArray(p.institution)?'invalid':undefined;
 const result=await loadCampus(requested);
 if(result.kind==='ready')return <>{result.memberships.length>1&&<div className="campus-institutions"><p>Choose institution:</p>{result.memberships.map(m=><Link key={m.id} aria-current={m.id===result.selected?'page':undefined} href={'/campus?institution='+encodeURIComponent(m.id)}>{m.name} · {m.role}</Link>)}</div>}<CampusDashboard key={result.selected+result.data.role} initial={result.data}/></>;
 const messages={disabled:'Institutional access is not enabled in this environment.', 'signed-out':'Sign in with a verified account to continue.',unassigned:'No active membership was found for the requested institution. Contact your institution operator.',error:'Campus records could not be securely loaded. Try again later.'};
 return <main className="campus-access"><section className="panel"><p className="eyebrow">CAMPUS CONTROL</p><h1>One campus. Clearer decisions.</h1><p role="status">{messages[result.kind]}</p><div className="hero-actions"><Link className="cta" href="/auth/login">Sign in</Link><Link className="secondary-cta" href="/campus/demo">Explore fictional dashboard</Link></div><Link href="/workspace">Continue to personal planner</Link></section></main>;
}
