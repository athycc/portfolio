import type { Metadata } from "next";
import { PageShell } from "@/components/site-shell";
import { DeskWork } from "@/components/desk-work";
import { pageMetadata, projectsData } from "@/lib/seo";
export const metadata: Metadata = pageMetadata(
  "Work",
  "All 14 projects: websites, QA, Power BI, automation, community platforms and original experiments.",
  "/projects",
);
export default function ProjectsPage() {
  return (
    <PageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectsData).replace(/</g, "\\u003c") }}
      />
      <h1 id="gallery-page-title" className="sr-only">
        Work
      </h1>
      <DeskWork variant="gallery" />
    </PageShell>
  );
}
