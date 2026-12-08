export type Role='admin'|'faculty'|'student';
export type Status='on_track'|'below_target'|'unknown'|'incomplete';
export type Membership={institution_id:string;role:Role;active:true};
export type AttendanceRow={id:string;classId:string;className:string;name:string;email:string;target:number;recorded:number;conducted:number;attended:number;missing:number;percent:number|null;status:Status};
export type CampusData={role:Role;institution:string;rows:AttendanceRow[];classes:{id:string;name:string}[];truncated:boolean;demo:boolean};
export function isRole(v:unknown):v is Role{return v==='admin'||v==='faculty'||v==='student'}
export function chooseMembership(values:unknown[],requested:string|undefined):Membership|null{
 const rows=values.filter((r):r is Membership=>!!r&&typeof r==='object'&&'institution_id' in r&&typeof r.institution_id==='string'&&'role' in r&&isRole(r.role)&&'active' in r&&r.active===true);
 return requested===undefined?rows[0]??null:rows.find(r=>r.institution_id===requested)??null;
}
export function parseAttendance(raw:unknown,institution:string):AttendanceRow|null{
 if(!raw||typeof raw!=='object')return null;
 const r=raw as Record<string,unknown>;
 if(r.institution_id!==institution||typeof r.class_id!=='string'||typeof r.enrollment_id!=='string'||typeof r.student_name!=='string'||typeof r.email!=='string')return null;
 const ints=[r.target,r.recorded_sessions,r.conducted_sessions,r.attended_sessions,r.unrecorded_sessions];
 if(!ints.every(v=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0))return null;
 const [target,recorded,conducted,attended,missing]=ints as number[];
 if(target<1||target>100||attended>recorded||recorded>conducted||missing!==conducted-recorded)return null;
 const status:Status=recorded===0?'unknown':missing>0?'incomplete':100*attended<target*recorded?'below_target':'on_track';
 const percent=recorded===0?null:100*attended/recorded;
 if(r.status!==status||(percent===null?r.attendance_percent!==null:typeof r.attendance_percent!=='number'||Math.abs(r.attendance_percent-percent)>1e-7))return null;
 return {id:r.enrollment_id,classId:r.class_id,className:'Class',name:r.student_name,email:r.email,target,recorded,conducted,attended,missing,percent,status};
}
export function filterAttendance(rows:AttendanceRow[],search:string,status:string,classId:string){
 const q=search.trim().toLowerCase();
 return rows.filter(r=>(status==='all'||r.status===status)&&(classId==='all'||r.classId===classId)&&(!q||[r.name,r.email,r.className].some(s=>s.toLowerCase().includes(q))));
}
export function stats(rows:AttendanceRow[]){return {total:rows.length,below:rows.filter(r=>r.status==='below_target').length,onTrack:rows.filter(r=>r.status==='on_track').length,unknown:rows.filter(r=>r.status==='unknown'||r.status==='incomplete').length}}
export const statusText:Record<Status,string>={on_track:'On track',below_target:'Below target',unknown:'No records',incomplete:'Incomplete marks'};
const demoClasses=[{id:'software',name:'Software Engineering'},{id:'database',name:'Database Systems'},{id:'programming',name:'Programming'}];
export function demoData(role:Role):CampusData{
 const values=[
 ['a','software','Demo student','student@example.test',36,50,50],
 ['b','software','Demo learner B','learner-b@example.test',42,50,50],
 ['c','software','Demo learner C','learner-c@example.test',0,0,0],
 ['d','database','Demo student','student@example.test',42,50,50],
 ['e','database','Demo learner D','learner-d@example.test',31,50,50],
 ['f','programming','Demo learner E','learner-e@example.test',15,20,25],
 ] as const;
 const rows:AttendanceRow[]=values.filter(r=>role==='admin'||(role==='faculty'&&r[1]==='software')||(role==='student'&&r[2]==='Demo student')).map(([id,classId,name,email,attended,recorded,conducted])=>({
 id,classId,className:demoClasses.find(c=>c.id===classId)!.name,name,email:role==='student'?'':email,target:75,recorded,conducted,attended,missing:conducted-recorded,percent:recorded?100*attended/recorded:null,status:recorded===0?'unknown':conducted>recorded?'incomplete':100*attended<75*recorded?'below_target':'on_track'
 }));
 return {role,institution:'CampusPilot demonstration campus',rows,classes:demoClasses.filter(c=>rows.some(r=>r.classId===c.id)),truncated:false,demo:true};
}
