import type { Metadata } from "next";
import { PageShell } from "@/components/site-shell";
import { DeskLife } from "@/components/desk-life";
import { pageMetadata } from "@/lib/seo";
export const metadata: Metadata = pageMetadata(
  "Life",
  "Cath’s photographs of life, community events and volunteering.",
  "/life",
);
export default function LifePage() {
  return (
    <PageShell>
      <h1 className="sr-only">Life</h1>
      <DeskLife standalone />
    </PageShell>
  );
}
