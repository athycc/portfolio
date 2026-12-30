'use client';
import { useEffect, useRef } from 'react';

export function HeroVideo() {
  const ref=useRef<HTMLVideoElement>(null);
  useEffect(()=>{
    const video=ref.current!;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let visible=true,started=false;
    const sync=()=>{
      if(!reduced.matches && visible && !document.hidden && started) void video.play().catch(()=>{});
      else video.pause();
    };
    const timer=setTimeout(()=>{if(!reduced.matches){video.src='/videos/aws-scd-highlights.mp4';started=true;sync();}},1500);
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});observer.observe(video);
    reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
    return ()=>{clearTimeout(timer);observer.disconnect();reduced.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);video.pause();};
  },[]);
  return <video ref={ref} poster="/projects/scd-mega-highlights.webp" muted loop playsInline preload="none" aria-label="Muted AWS Student Community Day highlights"/>;
}
