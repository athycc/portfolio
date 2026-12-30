'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export function VisitLoader() {
  const [progress,setProgress]=useState(100);
  const reduced=useReducedMotion();
  useEffect(()=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches || performance.now()>1700) return;
    try {if(sessionStorage.getItem('cath-wonder-visit')) return; sessionStorage.setItem('cath-wonder-visit','1');} catch {return;}
    let frame=0;
    const start=performance.now();
    const tick=(now:number)=>{const next=Math.min(100,Math.floor((now-start)/11));setProgress(next);if(next<100)frame=requestAnimationFrame(tick);};
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[]);
  return <AnimatePresence>{progress<100 && !reduced && <motion.div className="visit-loader" role="status" aria-label="Opening portfolio" initial={{y:0}} exit={{y:'-100%'}} transition={{duration:.35,ease:[.22,1,.36,1]}}>
    <span className="mono-label">CATH NOTADO / A LITTLE WONDER</span><img src="/character/cath-cutout.png" width="180" height="180" alt=""/><span className="loader-number" aria-hidden="true">{String(progress).padStart(2,'0')}<small>%</small></span><button onClick={()=>setProgress(100)}>Skip introduction</button>
  </motion.div>}</AnimatePresence>;
}
