'use client';
import { useEffect, useState } from 'react';

export function DeskHeader() {
  const [theme,setTheme]=useState('system');
  const [clock,setClock]=useState('MANILA, PH');
  useEffect(()=>{
    const update=()=>setClock(new Intl.DateTimeFormat('en-PH',{timeZone:'Asia/Manila',hour:'2-digit',minute:'2-digit',hour12:true}).format(new Date())+' · MANILA');
    update(); const timer=setInterval(update,30000);
    setTheme(document.documentElement.dataset.theme||'system');
    return ()=>clearInterval(timer);
  },[]);
  function toggle(){const dark=document.documentElement.dataset.theme==='dark'||(!document.documentElement.dataset.theme&&matchMedia('(prefers-color-scheme: dark)').matches);const next=dark?'light':'dark';document.documentElement.dataset.theme=next;setTheme(next);try{localStorage.setItem('cath-theme',next);}catch{}}
  return <header className="desk-topbar"><a href="/#about" className="desk-monogram" aria-label="Cath Notado, back to About">cn<span>✳</span></a><span className="desk-edition">A FEW THINGS ABOUT CATH</span><div className="topbar-right"><time suppressHydrationWarning>{clock}</time><button className="theme-toggle" onClick={toggle} aria-label="Toggle light and dark mode" title="Change appearance"><span aria-hidden="true">{theme==='dark'?'☼':'◐'}</span></button></div></header>;
}
