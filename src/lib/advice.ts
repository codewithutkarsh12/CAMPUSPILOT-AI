import {plan,type Input} from './engine.ts';
import {fallback} from './engine.ts';
export async function advise(input:Input,call:typeof fetch=fetch){
 const result=plan(input),defaultResult={mode:'rules' as const,explanation:fallback(result)};
 const key=process.env.GEMINI_API_KEY,model=process.env.GEMINI_MODEL;
 if(process.env.ENABLE_GEMINI!=='true'||!key||!model||!/^gemini-[a-z0-9.-]+$/.test(model))return defaultResult;
 try{
  const summary={atRisk:result.risks.filter(s=>s.recover===null||(s.recover??0)>0).length,overdue:result.schedule.filter(t=>t.days<0).length,unallocated:result.remaining,unused:result.unused};
  const response=await call('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{parts:[{text:'Give a short qualitative academic coaching suggestion based on this aggregate data. No numerical claims, no grades or guarantees. '+JSON.stringify(summary)}]}],generationConfig:{maxOutputTokens:180,responseMimeType:'application/json',responseSchema:{type:'OBJECT',properties:{explanation:{type:'STRING'}},required:['explanation']}}}),signal:AbortSignal.timeout(7000)});
  if(!response.ok)return defaultResult;
  const json=await response.json();
  const raw=JSON.parse(json.candidates?.[0]?.content?.parts?.[0]?.text??'null');
  if(!raw||typeof raw.explanation!=='string'||raw.explanation.length>500||!raw.explanation.trim()||/\d/.test(raw.explanation))return defaultResult;
  return {mode:'gemini' as const,explanation:raw.explanation.trim()};
 }catch{return defaultResult}
}
