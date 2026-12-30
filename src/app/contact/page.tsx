import { RevealWords } from "@/components/reveal-words";
import type { Metadata } from "next";
import { PageShell } from "@/components/site-shell";
import { ContactForm } from "@/components/contact-form";
import { email } from "@/data/portfolio";
import { SectionWipe } from "@/components/section-wipe";
export const metadata: Metadata = { title: "Contact", description: "Say hello to Cath Notado." };
export default function ContactPage() {
  return (
    <PageShell>
      <div className="inner-page contact-intro">
        <div className="motion-scene">
          <SectionWipe direction="vertical" />
          <p className="eyebrow">GOT A WHAT-IF?</p>
          <h1>
            <RevealWords text="Let’s make" />
            <br />
            <em>
              <RevealWords text="something work." />
            </em>
          </h1>
          <a href={"mailto:" + email}>{email}</a>
          <div className="contact-socials">
            <a href="https://www.linkedin.com/in/catherine-notado-679a29246/">LinkedIn</a>
            <a href="https://github.com/athycc">GitHub</a>
          </div>
          <a href="/projects">Explore the work</a>
        </div>
        <ContactForm />
      </div>
    </PageShell>
  );
}
