'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { featuredIds, portfolio } from '@/data/portfolio';
import { homeCopy, profile } from '@/data/site-content';
import { SiteHeader, SiteFooter } from './site-shell';
import { ScrollCompanion } from './scroll-companion';
import { ProjectImage } from './project-image';
import { HeroVideo } from './hero-video';
import { VisitLoader } from './visit-loader';

const featured=featuredIds.map(id=>portfolio.projects.find(p=>p.id===id)!);

export function HomePage() {
  const root=useRef<HTMLDivElement>(null);
  const [active,setActive]=useState(0);
  useEffect(()=>{
    let dispose=()=>{};let cancelled=false;
    const setup=async()=>{
      const [{gsap},{ScrollTrigger}]=await Promise.all([import('gsap'),import('gsap/ScrollTrigger')]);
      if(cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const media=gsap.matchMedia();
      media.add('(min-width: 800px) and (prefers-reduced-motion: no-preference)',()=>{
        const hero=root.current!.querySelector('.folded-poster');
        gsap.fromTo(hero,{rotationX:7,rotationY:-3,scale:.91},{rotationX:0,rotationY:3,scale:1.05,ease:'none',scrollTrigger:{trigger:'#hello',start:'top top',end:'bottom top',scrub:true}});
        gsap.fromTo('.intro-words',{y:80},{y:-60,ease:'none',scrollTrigger:{trigger:'#introduction',start:'top bottom',end:'bottom top',scrub:true}});
        gsap.to('.project-prism',{rotationY:-300,ease:'none',scrollTrigger:{trigger:'#recent-projects',start:'top top',end:'bottom bottom',scrub:true,onUpdate:self=>setActive(Math.min(5,Math.round(self.progress*5)))}});
      });
      dispose=()=>media.revert();
    };
    void setup();return()=>{cancelled=true;dispose();};
  },[]);
  const goToFace=(index:number)=>{
    const region=document.getElementById('recent-projects')!;
    window.scrollTo({top:region.getBoundingClientRect().top+scrollY+(region.offsetHeight-innerHeight)*index/5,behavior:'smooth'});
  };
  return <div className="wonder-site full-home motion-study" ref={root}>
    <a className="skip-link" href="#main-content">Skip to content</a><SiteHeader/><VisitLoader/>
    <main id="main-content" tabIndex={-1}>
      <section id="hello" className="reference-hero" aria-labelledby="home-title">
        <div className="hero-statement" data-companion-avoid><p>{homeCopy.eyebrow}</p><p>{profile.disciplines}</p></div>
        <div className="poster-perspective"><div className="folded-poster">
          <figure className="poster-panel poster-photo"><img src="/about/catherine-speaking-425.webp" alt="Catherine speaking at a community event" width="425" height="638" fetchPriority="high"/><figcaption data-companion-avoid>OBSERVE.<br/>ASK.<br/>MAKE.</figcaption></figure>
          <div className="poster-panel poster-type"><span className="mono-label">WONDER, IN THE MARGINS / 2026</span><h1 id="home-title" data-companion-avoid>{homeCopy.headline[0]}<br/><em>{homeCopy.headline[1]}</em></h1><span className="poster-scribble" data-companion-avoid aria-hidden="true">notice · question · make</span><div className="poster-bottom" data-companion-avoid><span>Based in<br/>Quezon City, Philippines</span><Link href="/projects">Explore my projects</Link></div></div>
          <figure className="poster-panel poster-film"><HeroVideo/><figcaption data-companion-avoid>AWS STUDENT COMMUNITY DAY<br/>MEGA MANILA, 2026</figcaption></figure>
        </div></div>
        <div className="companion-slot hero-companion-slot" aria-hidden="true"><img className="still-companion" src="/character/cath-cutout.png" alt="" width="240" height="240"/></div>
        <div className="hero-scroll-note"><span>SCROLL TO OPEN THE STORY</span><span aria-hidden="true">↓</span><span>( 00 — A BEGINNING )</span></div>
      </section>

      <section id="introduction" className="reference-introduction" aria-labelledby="intro-title">
        <span className="mono-label intro-label">( 01 — IN THE MARGINS )</span>
        <div className="intro-words" data-companion-avoid><h2 id="intro-title">{homeCopy.introduction.heading[0]}<br/><em>{homeCopy.introduction.heading[1]}</em><br/>{homeCopy.introduction.heading[2]}</h2></div>
        <div className="intro-bottom"><figure className="intro-portrait"><img src="/about/catherine-portrait-480.webp" alt="Catherine wearing an AWS Student Builder Group lanyard" width="480" height="708" loading="lazy"/><figcaption data-companion-avoid>Cath, beyond the tabs.</figcaption></figure><div data-companion-avoid><p>{homeCopy.introduction.paragraphs[0]}</p><p>{homeCopy.introduction.paragraphs[1]}</p><Link className="underlined-link" href="/contact#about">A little more about me</Link></div></div>
        <div className="companion-slot intro-companion-slot" aria-hidden="true"><img className="still-companion" src="/character/cath-cutout.png" alt="" width="180" height="180"/></div>
      </section>

      <section className="principle principle-notice" id="notice" aria-labelledby="notice-title">
        <div className="principle-top" data-companion-avoid><p className="mono-label">(1) NOTICE</p><p>{homeCopy.principles[0].body}</p></div>
        <h2 id="notice-title" className="principle-word" data-companion-avoid>Notice<span>.</span></h2>
        <div className="principle-media"><figure><img src="/projects/scd-south-highlights.webp" alt="Attendees at AWS Student Community Day South Summit 2026" width="1600" height="900" loading="lazy"/><figcaption data-companion-avoid>South Summit / website development & QA</figcaption></figure><aside data-companion-avoid><span className="handwritten">look a little closer.</span><p>Playwright checks, responsive testing, and real user journeys.</p><Link href="/projects/south">AWS SCD South website</Link></aside></div>
        <div className="companion-slot principle-slot right" aria-hidden="true"><img className="still-companion" src="/character/cath-cutout.png" alt="" width="200" height="200"/></div>
      </section>

      <section className="principle principle-question" id="question" aria-labelledby="question-title">
        <div className="principle-top" data-companion-avoid><p className="mono-label">(2) QUESTION</p><p>{homeCopy.principles[1].body}</p></div>
        <div className="question-composition"><figure><img src="/about/catherine-robotics-1080.webp" alt="Catherine with her robotics team at a competition" width="1080" height="810" loading="lazy"/><figcaption data-companion-avoid>Testing, learning, trying again / robotics</figcaption></figure><h2 id="question-title" data-companion-avoid>Ques<em>tion</em><span>?</span></h2></div>
        <p className="question-caption" data-companion-avoid>From a sumobot’s next move to a dashboard’s next question.</p>
        <div className="companion-slot principle-slot left" aria-hidden="true"><img className="still-companion" src="/character/cath-cutout.png" alt="" width="200" height="200"/></div>
      </section>

      <section className="principle principle-make" id="make" aria-labelledby="make-title">
        <div className="principle-top" data-companion-avoid><p className="mono-label">(3) MAKE</p><p>{homeCopy.principles[2].body}</p></div>
        <div className="make-title" data-companion-avoid><h2 id="make-title">Make<em> it real.</em></h2><span className="handwritten">with care, and with people.</span></div>
        <figure className="make-community"><img src="/projects/scd-mega-highlights.webp" alt="AWS Student Community Day Mega Manila 2026 group photo" width="1600" height="900" loading="lazy"/><figcaption data-companion-avoid><span>390 ATTENDEES / 52 VOLUNTEERS / 5 SPONSORS</span><span>SCD MEGA MANILA · EVENT HEAD & WEBSITE QA</span></figcaption></figure>
        <div className="companion-slot principle-slot right" aria-hidden="true"><img className="still-companion" src="/character/cath-cutout.png" alt="" width="180" height="180"/></div>
      </section>

      <section id="recent-projects" className="reference-projects" aria-labelledby="featured-title">
        <div className="featured-pin"><div className="featured-heading"><h2 id="featured-title">Recent <em>projects</em></h2><span className="mono-label">06 SELECTED / 14 IN THE COLLECTION</span></div>
          <div className="prism-scene"><div className="project-prism">{featured.map((project,index)=><article className="prism-face" key={project.id} style={{'--face':index} as React.CSSProperties}><ProjectImage project={project} priority={index===0}/><div className="prism-caption" data-companion-avoid><span>{String(index+1).padStart(2,'0')} / {project.role}</span><h3>{project.title}</h3><Link href={'/projects/'+project.id} onFocus={()=>goToFace(index)}>Explore project</Link></div></article>)}</div></div>
          <div className="featured-control" data-companion-avoid><p aria-live="polite"><span className="mono-label">{String(active+1).padStart(2,'0')} / 06</span>{featured[active].title}</p><div><button aria-label="Previous featured project" disabled={active===0} onClick={()=>goToFace(active-1)}>←</button><button aria-label="Next featured project" disabled={active===5} onClick={()=>goToFace(active+1)}>→</button><Link href="/projects">View all 14 projects</Link></div></div>
          <div className="mobile-featured">{featured.map(project=><Link key={project.id} href={'/projects/'+project.id} className="mobile-featured-card"><ProjectImage project={project}/><span>{project.role}</span><h3>{project.title}</h3></Link>)}</div>
        </div>
        <div className="companion-slot projects-companion-slot" aria-hidden="true"><img className="still-companion" src="/character/cath-cutout.png" alt="" width="160" height="160"/></div>
      </section>

      <section className="keyword-section" aria-labelledby="skills-title"><span className="mono-label">( THE TOOLS CHANGE. THE CURIOSITY STAYS. )</span><h2 id="skills-title" data-companion-avoid><span>Development</span><em>Data</em><span>Automation</span><em>QA</em><span>Community</span><em>UI/UX</em></h2><Link href="/contact#skills">My skills & experience</Link></section>
    </main><SiteFooter home/><ScrollCompanion/>
  </div>;
}
