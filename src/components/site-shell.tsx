import { DeskHeader } from "./desk-header";
import { DeskFooter } from "./desk-footer";
import { SectionMotion } from "./section-motion";
import { MotionRibbon } from "./motion-motifs";
export function SiteHeader() {
  return <DeskHeader />;
}
export function SiteFooter(_props: { home?: boolean }) {
  return <DeskFooter />;
}
export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="desk-site">
      <SectionMotion />
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <DeskHeader />
      <main id="main-content" tabIndex={-1}>
        {children}
        <MotionRibbon words />
      </main>
      <DeskFooter />
    </div>
  );
}
