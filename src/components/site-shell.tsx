'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { email } from '@/data/portfolio';

export function SiteHeader() {
  const pathname=usePathname();
  return <header className="wonder-header"><Link className="wonder-name" href="/">Cath Notado<span>.</span></Link>
    <span className="header-specialty">Development / Data / Automation</span>
    <nav aria-label="Main navigation">{[['/','Home'],['/projects','Projects'],['/contact','Contact']].map(([href,label])=><Link key={href} href={href} aria-current={href==='/'?pathname==='/'?'page':undefined:pathname.startsWith(href)?'page':undefined}>{label}</Link>)}</nav>
    <span className="header-place">Quezon City, PH</span></header>;
}

export function SiteFooter({home=false}:{home?:boolean}) {
  return <footer className="wonder-footer" id={home?'goodbye':undefined}>
    <div className="footer-topline"><span>( A GOOD PLACE TO BEGIN )</span><span>DEVELOPMENT / DATA / AUTOMATION</span></div>
    <div className="footer-composition"><div className="companion-slot" aria-hidden="true"><img className={home?'still-companion':'footer-character'} src="/character/cath-cutout.png" width="300" height="300" alt="" loading="lazy"/></div>
      <div data-companion-avoid><p className="mono-label">A little curiosity. A new possibility.</p><h2>Let’s make<br/><em>something matter.</em></h2><a className="footer-mail" href={'mailto:'+email}>{email}</a></div></div>
    <div className="footer-links" data-companion-avoid><Link href="/contact">Contact & about</Link><a href="https://www.linkedin.com/in/catherine-notado-679a29246/" target="_blank" rel="noreferrer">LinkedIn</a><a href="https://github.com/athycc" target="_blank" rel="noreferrer">GitHub</a><a href="/resume/catherine-notado.pdf" target="_blank" rel="noreferrer">Résumé PDF</a><span>CATH NOTADO © {new Date().getFullYear()}</span></div>
  </footer>;
}

export function PageShell({children}:{children:React.ReactNode}) {
  return <div className="wonder-site"><a className="skip-link" href="#main-content">Skip to content</a><SiteHeader/><main id="main-content" tabIndex={-1}>{children}</main><SiteFooter/></div>;
}
