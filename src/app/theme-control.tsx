'use client';
import {useEffect,useState} from 'react';
type Theme='light'|'dark'|'system';
const allowed=(v:unknown):v is Theme=>v==='light'||v==='dark'||v==='system';
export default function ThemeControl(){
 const [theme,setTheme]=useState<Theme>('system');
 useEffect(()=>{try{const saved=localStorage.getItem('campuspilot-theme');if(allowed(saved)){setTheme(saved);document.documentElement.dataset.theme=saved}}catch{}},[]);
 function choose(v:Theme){setTheme(v);document.documentElement.dataset.theme=v;try{localStorage.setItem('campuspilot-theme',v)}catch{}}
 return <label className="theme-control"><span>Appearance</span><select aria-label="Appearance" value={theme} onChange={e=>choose(e.target.value as Theme)}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label>
}
