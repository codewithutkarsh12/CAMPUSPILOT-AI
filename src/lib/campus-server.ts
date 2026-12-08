import {serverAuth} from './supabase/server';
import {chooseMembership,parseAttendance,type CampusData,type Membership} from './campus-dashboard';
export type CampusResult={kind:'disabled'|'signed-out'|'unassigned'|'error'}|{kind:'ready';data:CampusData;memberships:{id:string;name:string;role:Membership['role']}[];selected:string};
export async function loadCampus(requested?:string):Promise<CampusResult>{
 if(process.env.CAMPUS_ENABLED!=='true')return {kind:'disabled'};
 try{
  const auth=await serverAuth(true);
  if(!auth)return {kind:'disabled'};
  const {data:{user},error:identityError}=await auth.client.auth.getUser();
  if(identityError||!user?.email_confirmed_at||user.is_anonymous)return {kind:'signed-out'};
  const memberships=await auth.client.from('memberships').select('institution_id,role,active').eq('user_id',user.id).eq('active',true).order('institution_id').limit(51);
  if(memberships.error||!memberships.data||memberships.data.length>50)return {kind:'error'};
  const selected=chooseMembership(memberships.data,requested);
  if(!selected)return {kind:'unassigned'};
  const institution=selected.institution_id;
  const orgs=await auth.client.from('institutions').select('id,name').in('id',memberships.data.map(m=>m.institution_id)).limit(50);
  if(orgs.error||!orgs.data)return {kind:'error'};
  const name=orgs.data.find(o=>o.id===institution)?.name;
  if(typeof name!=='string')return {kind:'unassigned'};
  const fields='institution_id,class_id,enrollment_id,user_id,student_name,email,target,recorded_sessions,conducted_sessions,attended_sessions,unrecorded_sessions,attendance_percent,status';
  let query=auth.client.from('attendance_summary').select(fields).eq('institution_id',institution);
  if(selected.role==='student')query=query.eq('user_id',user.id);
  const [records,classes]=await Promise.all([
   query.order('class_id').order('enrollment_id').limit(201),
   auth.client.from('classes').select('id,name').eq('institution_id',institution).order('id').limit(201)
  ]);
  if(records.error||classes.error||!records.data||!classes.data)return {kind:'error'};
  const classMap=new Map(classes.data.map(c=>[c.id,c.name]));
  const parsed=records.data.slice(0,200).map(r=>{
   if(selected.role==='student'&&r.user_id!==user.id)return null;
   const value=parseAttendance(r,institution);
   if(!value)return null;
   return {...value,className:classMap.get(value.classId)??'Class',email:selected.role==='student'?'':value.email};
  });
  if(parsed.some(r=>r===null))return {kind:'error'};
  // Recheck the current live role after data reads; RLS applies independently on every query.
  const again=await auth.client.from('memberships').select('institution_id,role,active').eq('user_id',user.id).eq('institution_id',institution).maybeSingle();
  if(again.error||!again.data||chooseMembership([again.data],institution)?.role!==selected.role)return {kind:'unassigned'};
  return {kind:'ready',selected:institution,memberships:memberships.data.flatMap(m=>{const valid=chooseMembership([m],undefined),o=orgs.data.find(x=>x.id===m.institution_id);return valid&&o?[{id:o.id,name:o.name,role:valid.role}]:[]}),
   data:{role:selected.role,institution:name,classes:classes.data.slice(0,200),rows:parsed.filter(r=>r!==null),truncated:records.data.length>200||classes.data.length>200,demo:false}};
 }catch{return {kind:'error'}}
}
