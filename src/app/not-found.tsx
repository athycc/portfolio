import Link from "next/link";
import { PageShell } from "@/components/site-shell";
import { RevealWords } from "@/components/reveal-words";
export default function NotFound() {
  return (
    <PageShell>
      <section className="inner-page">
        <p className="eyebrow">404 / A LITTLE OFF THE PATH</p>
        <h1 style={{ fontSize: 80, margin: "30px 0" }}>
          <RevealWords text="Let’s find" />
          <br />
          <em>
            <RevealWords text="our way back." />
          </em>
        </h1>
        <img
          src="/desk/cutouts/footer-head.webp"
          width="160"
          height="160"
          loading="lazy"
          alt="Black-bob character wearing sunglasses"
        />
        <p style={{ margin: "25px 0" }}>This page doesn’t exist.</p>
        <Link href="/">Back to Cath’s desk</Link>
      </section>
    </PageShell>
  );
}
