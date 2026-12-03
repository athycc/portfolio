import type { Metadata } from 'next';
import './globals.css';
import './site.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.VERCEL_URL ? 'https://'+process.env.VERCEL_URL : 'http://127.0.0.1:4180'),
  title: { default: 'Cath Notado | Development, Data & Automation', template: '%s | Cath Notado' },
  description: 'Catherine Notado, an IT student and community builder in Quezon City. Explore development, QA, data, automation, and events.',
  openGraph: { title: 'Cath Notado — Curiosity, put to work.', description: 'Development / Data / Automation · Quezon City, Philippines', images: [{url:'/og/wonder-in-the-margins.png',width:1200,height:630}] },
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
