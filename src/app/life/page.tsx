import type { Metadata } from "next";
import { PageShell } from "@/components/site-shell";
import { DeskLife } from "@/components/desk-life";
export const metadata: Metadata = {
  title: "Life",
  description: "Cath’s photographs of life, community events and volunteering.",
};
export default function LifePage() {
  return (
    <PageShell>
      <h1 className="sr-only">Life</h1>
      <DeskLife standalone />
    </PageShell>
  );
}
