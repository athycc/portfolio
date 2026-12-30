import type { Metadata } from "next";
import { PageShell } from "@/components/site-shell";
import { DeskWork } from "@/components/desk-work";
export const metadata: Metadata = {
  title: "Work",
  description:
    "All 14 projects: websites, QA, Power BI, automation, community platforms and original experiments.",
};
export default function ProjectsPage() {
  return (
    <PageShell>
      <h1 id="gallery-page-title" className="sr-only">
        Work
      </h1>
      <DeskWork variant="gallery" />
    </PageShell>
  );
}
