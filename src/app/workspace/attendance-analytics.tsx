'use client';
import {useState} from 'react';
import {trend} from '../../lib/history.ts';
import type {Subject} from '../../lib/engine.ts';
export default function AttendanceAnalytics({subjects}:{subjects:Subject[]}){
 const [id,setId]=useState('');
 const subject=subjects.find(s=>s.id===id)??subjects[0],points=trend(subject?.history??[]);
 const first=points[0],last=points.at(-1),delta=first&&last?last.percent-first.percent:0;
 const coords=points.map((p,i)=>({x:42+i*306/Math.max(1,points.length-1),y:16+(100-p.percent)*1.42}));
 return <section className="panel analytics-panel" id="analytics"><div className="eyebrow">ATTENDANCE / RECORDED PROGRESS</div><h2>Attendance trends</h2><p>Every actual attendance update records a snapshot. No invented past data.</p>
 {!subject?<p className="empty">Add a subject to start recording progress.</p>:<><label>Analytics subject<select value={subject.id} onChange={e=>setId(e.target.value)}>{subjects.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
 <div className="trend-kpis"><div><span>Current attendance</span><strong>{subject.total?(100*subject.attended/subject.total).toFixed(1)+'%':'—'}</strong></div><div><span>Recorded change</span><strong>{points.length>1?(delta>0?'+':'')+delta.toFixed(2)+' pp':'—'}</strong></div><div><span>Recorded updates</span><strong>{points.length}</strong></div></div>
 {points.length<2?<p className="empty">Record attended or missed classes to build your trend. Older history was not available before this upgrade.</p>:<><svg className="trend-chart" viewBox="0 0 360 190" role="img" aria-label={'Attendance trend for '+subject.name+', from '+first.percent.toFixed(1)+' to '+last!.percent.toFixed(1)+' percent; target '+subject.target+' percent'}><title>Recorded attendance trend by update</title>{[0,25,50,75,100].map(n=><g key={n}><line x1="42" x2="348" y1={16+(100-n)*1.42} y2={16+(100-n)*1.42} stroke="var(--line)"/><text x="2" y={20+(100-n)*1.42} fill="var(--muted)" fontSize="10">{n}%</text></g>)}<line x1="42" x2="348" y1={16+(100-subject.target)*1.42} y2={16+(100-subject.target)*1.42} stroke="var(--amber)" strokeWidth="1.5" strokeDasharray="5 4"/><polyline points={coords.map(p=>p.x+','+p.y).join(' ')} fill="none" stroke="var(--green)" strokeWidth="3" strokeLinejoin="round"/>{coords.map((p,i)=><circle key={i} cx={p.x} cy={p.y} r={points.length>20?1.5:3.5} fill="var(--green)"/>)}<text x="42" y="181" fill="var(--muted)" fontSize="10">First record</text><text x="348" y="181" textAnchor="end" fill="var(--muted)" fontSize="10">Latest record</text></svg><p className="trend-legend"><span>● Recorded attendance</span><span>– – Target {subject.target}%</span></p></>}
 <details><summary>Recorded attendance data ({points.length})</summary><div className="trend-table"><table><thead><tr><th scope="col">Date</th><th scope="col">Attended</th><th scope="col">Total</th><th scope="col">Rate</th></tr></thead><tbody>{points.slice().reverse().map((p,i)=><tr key={i}><td>{p.date}</td><td>{p.attended}</td><td>{p.total}</td><td>{p.percent.toFixed(2)}%</td></tr>)}</tbody></table></div></details></>}
 </section>
}
