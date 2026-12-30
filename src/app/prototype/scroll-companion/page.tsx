import Link from "next/link";
import { PageShell } from "@/components/site-shell";
export const metadata = { robots: { index: false, follow: false } };
export default function PreviousStudy() {
  return (
    <PageShell>
      <section className="inner-page">
        <p className="eyebrow">AN EARLIER STUDY</p>
        <h1 style={{ fontSize: 70, margin: "30px 0" }}>
          A new page
          <br />
          <em>on the desk.</em>
        </h1>
        <p>This earlier motion study has been superseded by the approved desk portfolio.</p>
        <p style={{ marginTop: 30 }}>
          <Link href="/">Explore Cath’s current portfolio</Link>
        </p>
      </section>
    </PageShell>
  );
}
