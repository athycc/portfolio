import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { motionTiming } from "@/lib/motion";
import "./desk.css";
import "./motion.css";
import "./reference-motion.css";
import "./interface-motion.css";
import "./pixel-text.css";
import { PageTransitions } from "@/components/page-transitions";
import { VisitLoader } from "@/components/visit-loader";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : "http://127.0.0.1:4180",
  ),
  title: { default: "Cath Notado | Business, Data & Code", template: "%s | Cath Notado" },
  description:
    "Catherine Notado, an IT student and community builder in Quezon City. Explore development, QA, data, automation, and events.",
  openGraph: {
    title: "Cath Notado — What if, into what works.",
    description: "Business Technology · Data Analytics · AI & Automation · Software Development",
    images: [{ url: "/og/cath-desk.png", width: 1200, height: 630 }],
  },
  icons: {
    icon: [{ url: "/icon.png", type: "image/png", sizes: "48x48" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const themeScript =
    "try{var t=localStorage.getItem('cath-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}try{if(sessionStorage.getItem('cath-ambient-paused')==='1')document.documentElement.dataset.motionPaused='true'}catch(e){}" +
    "(function(){try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!sessionStorage.getItem('cath-motion-visit')){sessionStorage.setItem('cath-motion-visit','1');document.documentElement.dataset.opening='true';var finish=function(){delete document.documentElement.dataset.opening;document.removeEventListener('click',skip)};var skip=function(e){if(e.target.closest&&e.target.closest('[data-skip-intro]'))finish()};document.addEventListener('click',skip);setTimeout(finish,900)}}catch(e){}})()";
  return (
    <html
      lang="en"
      suppressHydrationWarning
      style={
        {
          "--motion-control": `${motionTiming.control}s`,
          "--motion-content": `${motionTiming.content}s`,
          "--motion-reveal": `${motionTiming.reveal}s`,
          "--motion-pixel": `${motionTiming.pixel}s`,
          "--motion-stagger": `${motionTiming.stagger}s`,
        } as CSSProperties
      }
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <noscript>
          <style>{`
          .standalone-gallery .is-gallery-wall{height:auto!important}
          .standalone-gallery .project-gallery-stage{position:static!important;height:auto!important;overflow:visible!important}
          .standalone-gallery .project-gallery-camera{height:auto!important;overflow:visible!important;perspective:none!important;visibility:visible!important}
          .standalone-gallery .project-gallery-wall{position:static!important;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;padding:30px 22px;width:auto!important;height:auto!important;transform:none!important}
          .standalone-gallery .project-gallery-slot{position:static!important;transform:none!important;width:auto!important;opacity:1!important;pointer-events:auto!important}
          .standalone-gallery .project-title-block,.standalone-gallery .life-gallery-caption,.standalone-gallery .project-detail{display:block!important}
          .standalone-gallery .project-view-switch,.standalone-gallery .gallery-navigation,.standalone-gallery .desk-filters{display:none!important}
          .life-gallery-intro button.life-album-open{display:none!important}
        `}</style>
        </noscript>
      </head>
      <body>
        <VisitLoader />
        <PageTransitions />
        {children}
      </body>
    </html>
  );
}
