import {plan,type Input} from './engine.ts';
export function reportText(input:Input,demo:boolean){
 const p=plan(input);
 const lines=['CAMPUSPILOT AI — ACADEMIC ACTION PLAN',demo?'Illustrative demo records':'Personal workspace records','', 'ATTENDANCE (current; hypothetical missed lectures: '+input.missed+')'];
 for(const s of p.risks)lines.push(s.name+': '+(s.percent===null?'Not measured':s.percent.toFixed(1)+'%')+'; target '+s.target+'%; '+(s.projected===null?'recovery unknown until lectures are recorded':s.recover===null?'target cannot be recovered':s.recover+' consecutive lectures to recover in scenario'));
 lines.push('','STUDY PLAN — '+input.budget+' minutes available');
 for(const t of p.schedule)lines.push(t.title+': '+t.allocated+' of '+t.minutes+' minutes; due '+(t.days<0?'overdue by '+(-t.days)+' days':t.days===0?'today':'in '+t.days+' days'));
 lines.push('','Unallocated workload: '+p.remaining+' minutes.','Independent planning aid. Verify attendance policy and deadlines with your college.');
 return lines.join('\n')+'\n';
}
