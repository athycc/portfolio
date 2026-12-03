import Link from 'next/link';
import { PageShell } from '@/components/site-shell';
export default function NotFound(){return <PageShell><div className="not-found"><img src="/character/cath-cutout.png" alt="" width="180" height="180"/><p className="mono-label">404 / A TURN IN THE MARGINS</p><h1>A page still<br/><em>waiting to be written.</em></h1><p>This page could not be found.</p><Link href="/">Return home</Link></div></PageShell>;}
