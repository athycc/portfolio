'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { studySections } from '@/data/motion-study';
import { ScrollCompanion } from './scroll-companion';

export function MotionStudy() {
  const reduced = useReducedMotion();
  return <div className="motion-study">
    <a href="#hello" className="skip-link">Skip to the study</a>
    <header className="study-header">
      <a href="#hello" className="wordmark" aria-label="Cath Notado, beginning">Cath Notado<span className="wordmark-dot">.</span></a>
      <nav aria-label="Motion study"><a href="#introduction">Introduction</a><a href="#notice">Principles</a><a href="#recent-projects">Work</a></nav>
      <span className="study-status">Motion study / 01</span>
    </header>
    <main>
      {studySections.map((section,index) => <section key={section.id} id={section.id}
        className={`study-section study-${section.id} companion-${section.side}`} aria-labelledby={`${section.id}-title`} tabIndex={-1}>
        <span className="folio" aria-hidden="true">{section.number} / CATH’S FIELD GUIDE</span>
        <div className="study-composition">
          <motion.div className="study-copy" data-companion-avoid
            initial={false} whileInView={reduced ? undefined : {opacity:1,y:0}} viewport={{once:true,amount:.2}}
            transition={{duration:.65,ease:[.22,1,.36,1]}}>
            <p className="eyebrow">{section.label}</p>
            {index === 0 ? <h1 id={`${section.id}-title`}>Curiosity,<br/><em>put to work.</em><svg className="drawn-underline" viewBox="0 0 450 18" aria-hidden="true"><path d="M4 12 Q192 1 445 6 M24 16 Q250 8 421 12"/></svg></h1>
              : <h2 id={`${section.id}-title`}>{section.title.split('\n').map((line,i)=><span key={line}>{i===1?<em>{line}</em>:line}<br/></span>)}</h2>}
            <p className={index===0?'hero-disciplines':'study-description'}>{section.text}</p>
            {index===0 && <div className="hero-meta"><span>QUEZON CITY, PHILIPPINES</span><a href="#introduction">Follow the curiosity <span aria-hidden="true">↓</span></a></div>}
            {section.image && <figure className="study-photo"><img src={section.image.src} alt={section.image.alt} width="640" height="360" loading="lazy"/><figcaption>{section.id==='notice'?'A community, seen up close.':'The work stays in the foreground.'}</figcaption></figure>}
            {section.id==='question' && <div className="question-mark" aria-hidden="true">what if?</div>}
            {section.id==='make' && <div className="making-tags"><span>Websites</span><span>Workflows</span><span>Community</span></div>}
            {section.id==='goodbye' && <a className="study-button" href="mailto:notadocath@gmail.com">Write me a note</a>}
          </motion.div>
          <div className="companion-slot" aria-hidden="true">
            <img className="still-companion" src="/character/cath-cutout.png" alt="" width="360" height="360" loading={index===0?'eager':'lazy'}/>
            {index===0 && <span className="margin-note">a little wonder<br/>goes a long way.<svg viewBox="0 0 100 50"><path d="M2 4 Q74 0 70 40 M55 32 L70 42 L80 28"/></svg></span>}
          </div>
        </div>
        <div className="section-foot"><span>{index===0?'SCROLL TO EXPLORE':'WONDER, IN THE MARGINS'}</span><span>{String(index+1).padStart(2,'0')} — 07</span></div>
      </section>)}
    </main>
    <ScrollCompanion/>
    <footer className="study-footer"><span>Character & scroll prototype · awaiting motion review</span><a href="#hello">Back to the beginning ↑</a></footer>
  </div>;
}
