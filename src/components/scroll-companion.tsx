'use client';

import { useEffect, useRef } from 'react';
import { studySections } from '@/data/motion-study';

type Frame = { x: number; y: number; size: number; rotation: number; squash: number };

export function ScrollCompanion() {
  const position = useRef<HTMLDivElement>(null);
  const character = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    let dispose: (() => void) | undefined;
    // No animation bundle or scroll listener is needed with reduced motion.
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const setup = async () => {
      dispose?.();
      dispose = undefined;
      if (preference.matches || cancelled) return;
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
      if (cancelled || preference.matches || !position.current || !character.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const mobile = innerWidth < 720;
      const holder = position.current;
      const drawing = character.current;
      const sections = studySections.map(section => document.getElementById(section.id)!);
      let stops: (Frame & { scroll: number })[] = [];
      const frame: Frame = { x: 0, y: 0, size: 1, rotation: 0, squash: 1 };

      const measure = () => {
        stops = sections.map((element, index) => {
          const slot = element.querySelector<HTMLElement>('.companion-slot')!;
          const bounds = slot.getBoundingClientRect();
          const size = mobile ? (index === 0 ? 154 : 104) : Math.min(studySections[index].size, innerHeight * .39);
          return {
            x: bounds.left + (bounds.width - size) / 2,
            y: mobile ? innerHeight - size - 70 : Math.min(innerHeight - size - 46, Math.max(150, innerHeight * .51 - size / 2)),
            size, rotation: mobile ? studySections[index].turn / 2 : studySections[index].turn,
            squash: 1,
            scroll: index === 0 ? 0 : Math.max(0, element.getBoundingClientRect().top + scrollY - innerHeight * .12),
          };
        });
      };

      const paint = () => {
        // Conservative square includes the rotated silhouette and its small bob.
        // Projected into an empty margin whenever a moving element approaches text.
        const padding = 12;
        const side = frame.size * 1.18;
        const inset = (side - frame.size) / 2;
        const obstacles = [...document.querySelectorAll<HTMLElement>('[data-companion-avoid]')]
          .map(element => element.getBoundingClientRect())
          .filter(rect => rect.bottom > 0 && rect.top < innerHeight);
        const clampX = (x: number) => Math.max(padding + inset, Math.min(innerWidth - frame.size - padding - inset, x));
        const clampY = (y: number) => Math.max(82 + inset, Math.min(innerHeight - frame.size - padding - inset, y));
        const preferred = { x: clampX(frame.x), y: clampY(frame.y) };
        const free = (point: {x:number;y:number}) => obstacles.every(rect =>
          point.x + frame.size + inset + padding <= rect.left || point.x - inset - padding >= rect.right ||
          point.y + frame.size + inset + padding <= rect.top || point.y - inset - padding >= rect.bottom);
        const candidates = [preferred, ...[padding + inset, innerWidth - frame.size - padding - inset].flatMap(x =>
          [innerHeight - frame.size - padding - inset, 88 + inset].map(y => ({x,y})))];
        const safe = candidates.filter(free).sort((a,b) =>
          (a.x-preferred.x)**2 + (a.y-preferred.y)**2 - (b.x-preferred.x)**2 - (b.y-preferred.y)**2)[0];
        // Extremely short viewports can have no free margin. Do not obscure content.
        holder.style.opacity = safe ? '1' : '0';
        if (!safe) return;
        holder.style.transform = `translate3d(${safe.x}px,${safe.y}px,0) scale(${frame.size / 360})`;
        drawing.style.transform = `rotate(${frame.rotation}deg) scale(${1 / frame.squash},${frame.squash})`;
      };

      measure();
      const context = gsap.context(() => {
        const timeline = gsap.timeline({
          onUpdate: paint,
          scrollTrigger: { trigger: document.querySelector('.motion-study'), start: 'top top', end: () => stops.at(-1)!.scroll, scrub: true, invalidateOnRefresh: true,
            onRefreshInit: measure, onRefresh: paint },
        });
        Object.assign(frame, stops[0]);
        paint();
        for (let index = 1; index < stops.length; index++) {
          const stop = stops[index];
          const previous = stops[index - 1];
          const duration = Math.max(1, stop.scroll - previous.scroll);
          timeline.to(frame, {
            x: () => stops[index].x, y: () => stops[index].y, size: () => stops[index].size,
            rotation: () => stops[index].rotation, ease: 'none', duration,
          });
          if (studySections[index].id === 'make' && !mobile) {
            const landing = stop.scroll;
            timeline.to(frame, {y: () => stops[index].y - 28, duration: duration * .14, ease:'sine.out'}, landing - duration * .28)
              .to(frame, {y: () => stops[index].y, squash:.93, duration: duration * .1, ease:'sine.in'}, landing - duration * .14)
              .to(frame, {squash:1, duration: duration * .04, ease:'none'}, landing - duration * .04);
          }
        }
        ScrollTrigger.refresh();
      });
      const resize = () => { void setup(); };
      window.addEventListener('resize', resize, {once:true});
      dispose = () => { context.revert(); window.removeEventListener('resize',resize); holder.style.opacity = '0'; };
    };
    const restart = () => { void setup(); };
    preference.addEventListener('change', restart);
    void setup();
    return () => { cancelled = true; dispose?.(); preference.removeEventListener('change',restart); };
  }, []);

  return <div ref={position} className="travelling-companion" data-testid="scroll-companion" aria-hidden="true">
    <div ref={character} className="companion-turn"><div className="companion-bob">
      {/* A transparent illustration, not a content image. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/character/cath-cutout.png" width="360" height="360" alt="" fetchPriority="high" />
    </div></div>
  </div>;
}
