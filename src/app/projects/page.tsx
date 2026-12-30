import { RevealWords } from "@/components/reveal-words";
import type { Metadata } from "next";
import { PageShell } from "@/components/site-shell";
import { ProjectCollection } from "@/components/project-collection";
export const metadata: Metadata = {
  title: "Projects",
  description:
    "All 14 projects: websites, QA, Power BI, automation, community platforms and original experiments.",
};
export default function ProjectsPage() {
  return (
    <PageShell>
      <div className="inner-page">
        <header className="page-heading">
          <p className="mono-label">( THE WORK / AN ONGOING COLLECTION )</p>
          <h1>
            <RevealWords text="Thought," />
            <br />
            <em>
              <RevealWords text="put into practice." />
            </em>
          </h1>
          <p>
            Websites, dashboards, workflows, and community. Different kinds of making, with my
            contribution clearly marked.
          </p>
        </header>
        <ProjectCollection />
      </div>
    </PageShell>
  );
}
