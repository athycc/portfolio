import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Cath Notado · Wonder, in the margins — motion study',
  description: 'An isolated scroll-companion prototype for Cath Notado’s portfolio redesign.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
