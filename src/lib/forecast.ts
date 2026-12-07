import {attendance} from './engine.ts';

export function forecast(attended:number,total:number,target:number,remaining:number,missed:number){
  attendance(attended,total,target,0);
  if(!Number.isInteger(remaining)||remaining<0||remaining>500||!Number.isInteger(missed)||missed<0||missed>remaining)throw Error('Invalid remaining classes or absences');
  const finalTotal=total+remaining;
  const minimumAttend=Math.max(0,Math.ceil((target*finalTotal-100*attended)/100));
  const feasible=finalTotal>0&&minimumAttend<=remaining;
  const plannedAttend=remaining-missed;
  const scenarioMeetsTarget=finalTotal?100*(attended+plannedAttend)>=target*finalTotal:null;
  return {minimumAttend,feasible,maxAbsences:feasible?remaining-minimumAttend:null,scenarioMeetsTarget,shortfall:Math.max(0,minimumAttend-plannedAttend),bestPercent:finalTotal?100*(attended+remaining)/finalTotal:null,scenarioPercent:finalTotal?100*(attended+plannedAttend)/finalTotal:null,plannedAttend};
}
