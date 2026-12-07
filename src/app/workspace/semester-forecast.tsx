'use client';
import {useState} from 'react';
import {forecast} from '../../lib/forecast.ts';
import type {Subject} from '../../lib/engine.ts';

const format=(n:number|null)=>n===null?'—':n.toFixed(1)+'%';
export default function SemesterForecast({subjects}:{subjects:Subject[]}){
  const [selected,setSelected]=useState('');
  const [remaining,setRemaining]=useState(10);
  const [missed,setMissed]=useState(2);
  const subject=subjects.find(s=>s.id===selected)??subjects[0];
  const result=subject?forecast(subject.attended,subject.total,subject.target,remaining,missed):null;
  return <section className="panel semester-lab" id="forecast">
    <div className="eyebrow">DECISION LAB / SEMESTER HORIZON</div>
    <h2>Can I still reach my target?</h2>
    <p>Estimate your remaining scheduled lectures to see whether recovery is possible before the semester ends. Nothing here changes your attendance records.</p>
    {!subject||!result?<p className="empty">Add a subject or load demo data to compare your options.</p>:<>
      <div className="forecast-controls">
        <label>Forecast subject<select value={subject.id} onChange={e=>setSelected(e.target.value)}>{subjects.map(s=><option value={s.id} key={s.id}>{s.name}</option>)}</select></label>
        <label>Remaining lectures<input type="number" min={0} max={500} value={remaining} onChange={e=>{const n=Math.max(0,Math.min(500,Math.trunc(Number(e.target.value)||0)));setRemaining(n);setMissed(m=>Math.min(m,n))}}/></label>
        <label>Planned absences<input type="number" min={0} max={remaining} value={missed} onChange={e=>setMissed(Math.max(0,Math.min(remaining,Math.trunc(Number(e.target.value)||0))))}/></label>
      </div>
      <div className="forecast-results" aria-live="polite">
        <div className="forecast-verdict">
          <span className="eyebrow">{result.scenarioMeetsTarget===null?'NOT ENOUGH DATA':!result.feasible?'TARGET OUT OF REACH':result.scenarioMeetsTarget?'ON TRACK IN THIS SCENARIO':'PLAN NEEDS ADJUSTMENT'}</span>
          <h3>{result.scenarioMeetsTarget===null?'Enter upcoming classes.':!result.feasible?'Even perfect future attendance is insufficient.':result.scenarioMeetsTarget?'Your plan meets the target.':'Attend '+result.shortfall+' more planned '+(result.shortfall===1?'lecture.':'lectures.')}</h3>
          <p>{!result.feasible?'Confirm your actual timetable and discuss options with your college.':'This scenario assumes every remaining lecture takes place and you attend all except the planned absences.'}</p>
        </div>
        <div className="forecast-numbers">
          <div><span>Minimum to attend</span><strong>{result.minimumAttend}<small> / {remaining}</small></strong></div>
          <div><span>Maximum absences</span><strong>{result.maxAbsences??'None'}</strong></div>
          <div><span>Projected final</span><strong>{format(result.scenarioPercent)}</strong></div>
        </div>
        <div className="forecast-bars">
          <div className="row"><span>Planned outcome</span><strong>{format(result.scenarioPercent)}</strong></div>
          <div className="track target-track" aria-hidden="true"><div style={{width:(result.scenarioPercent??0)+'%',background:result.scenarioMeetsTarget?'var(--green)':'var(--amber)'}}/><i style={{left:subject.target+'%'}}/></div>
          <div className="row"><span>Best possible outcome</span><strong>{format(result.bestPercent)}</strong></div>
          <div className="track target-track" aria-hidden="true"><div style={{width:(result.bestPercent??0)+'%'}}/><i style={{left:subject.target+'%'}}/></div>
          <small>Target marker: {subject.target}% · Based on estimated class count, not an official attendance allowance.</small>
        </div>
      </div>
      <div className="scenario-actions"><button type="button" onClick={()=>setMissed(0)}>Compare perfect attendance</button><button type="button" onClick={()=>{setRemaining(10);setMissed(2)}}>Reset forecast</button></div>
    </>}
  </section>;
}
