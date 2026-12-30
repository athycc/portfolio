import { DeskHeader } from "./desk-header";
import { DeskHero } from "./desk-hero";
import { DeskWork } from "./desk-work";
import { DeskLife } from "./desk-life";
import { DeskFooter } from "./desk-footer";
import { SectionMotion } from "./section-motion";
import { MotionDivider, MotionRibbon } from "./motion-motifs";
import { PixelScroll } from "./pixel-scroll";
import { profileData } from "@/lib/seo";

export function DeskHome() {
  return (
    <div className="desk-site">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileData).replace(/</g, "\\u003c") }}
      />
      <SectionMotion />
      <PixelScroll />
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <DeskHeader />
      <main id="main-content" tabIndex={-1}>
        <DeskHero />
        <MotionDivider />
        <DeskWork variant="overview" />
        <DeskLife homePreview />
        <MotionRibbon words />
      </main>
      <DeskFooter />
    </div>
  );
}
