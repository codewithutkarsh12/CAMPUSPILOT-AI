'use client';
import {useState} from 'react';
import {monthDays,shiftMonth,displayDate} from '../../lib/calendar.ts';
import type {Task} from '../../lib/engine.ts';
export default function DeadlineCalendar({tasks,today,onDate}:{tasks:Task[];today:string;onDate:(date:string)=>void}){
 const [view,setView]=useState(''),[selected,setSelected]=useState('');
 const month=view||today,chosen=selected||today;
 if(!today)return <section className="panel" id="calendar"><h2>Deadline calendar</h2><p>Preparing your calendar…</p></section>;
 const dates=monthDays(month),events=tasks.filter(t=>t.dueDate===chosen),monthLabel=new Intl.DateTimeFormat('en',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(month.slice(0,7)+'-01T00:00:00Z'));
 return <section className="panel calendar-panel" id="calendar"><div className="sectionhead"><div><div className="eyebrow">03 / DATE INTELLIGENCE</div><h2>Deadline calendar</h2><p>Actual due dates stay fixed; urgency updates as days pass.</p></div><span className="tag">{tasks.filter(t=>t.days<0).length} overdue</span></div>
 <div className="calendar-layout"><div><div className="row calendar-nav"><button type="button" aria-label="Previous month" disabled={month.slice(0,7)<='1900-02'} onClick={()=>setView(shiftMonth(month,-1))}>←</button><strong aria-live="polite">{monthLabel}</strong><button type="button" aria-label="Next month" disabled={month.slice(0,7)>='2199-11'} onClick={()=>setView(shiftMonth(month,1))}>→</button><button type="button" onClick={()=>{setView(today);setSelected(today)}}>Today</button></div>
 <div className="calendar-grid">{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=><span className="weekday" key={d}>{d}</span>)}{dates.map(date=>{const count=tasks.filter(t=>t.dueDate===date).length;return <button type="button" key={date} aria-label={displayDate(date)+', '+count+' deadlines'} aria-pressed={date===chosen} aria-current={date===today?'date':undefined} className={date.slice(0,7)===month.slice(0,7)?'day':'day other-month'} onClick={()=>setSelected(date)}><span>{Number(date.slice(-2))}</span>{count>0&&<small>{count}</small>}</button>})}</div></div>
 <div className="calendar-agenda"><div className="eyebrow">SELECTED DATE</div><h3>{displayDate(chosen)}</h3>{events.length?events.map(t=><div className="agenda-item" key={t.id}><strong>{t.title}</strong><span>{t.minutes} min · {t.days<0?'Overdue':t.days===0?'Due today':'Upcoming'}</span></div>):<p>No deadlines on this date.</p>}<button type="button" onClick={()=>onDate(chosen)}>Use date for new deadline</button></div></div>
 </section>
}
