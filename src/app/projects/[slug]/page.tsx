import { RevealWords, RevealCopy } from "@/components/reveal-words";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { portfolio } from "@/data/portfolio";
import { PageShell } from "@/components/site-shell";
import { ProjectImage } from "@/components/project-image";
import { ImageShutter } from "@/components/image-shutter";
import { SectionWipe } from "@/components/section-wipe";
import { pageMetadata, projectData } from "@/lib/seo";

export function generateStaticParams() {
  return portfolio.projects.map((project) => ({ slug: project.id }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = portfolio.projects.find((p) => p.id === slug);
  return pageMetadata(
    p?.title || "Project",
    p?.summary || "Project notes by Cath Notado.",
    "/projects/" + slug,
  );
}
export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = portfolio.projects.find((p) => p.id === slug);
  if (!p) notFound();
  return (
    <PageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectData(p)).replace(/</g, "\\u003c") }}
      />
      <article className="inner-page case-study">
        <header className="case-heading motion-scene">
          <SectionWipe />
          <Link className="mono-label" href="/projects">
            Back to all projects
          </Link>
          <p className="mono-label" style={{ marginTop: 40, marginBottom: 20 }}>
            {p.label} / {p.year}
          </p>
          <h1>
            <RevealWords text={p.title} />
          </h1>
          <p className="case-role">
            <RevealCopy text={"My role: " + p.role} />
          </p>
        </header>
        <div className="case-image">
          <ProjectImage project={p} priority />
          <ImageShutter />
        </div>
        <div className="case-sections">
          <section>
            <h2>Problem & goal</h2>
            <p>
              <RevealCopy text={p.caseStudy.goal} />
            </p>
          </section>
          <section>
            <h2>My role</h2>
            <p>
              <RevealCopy text={p.role} />
            </p>
          </section>
          <section>
            <h2>Tools</h2>
            <ul className="project-tools">
              {p.tech.map((tool) => (
                <li key={tool}>{tool}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2>How I approached it</h2>
            <ul>
              {(p.caseStudy.approach || p.details).map((detail) => (
                <li key={detail}>
                  <RevealCopy text={detail} />
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2>Outcome</h2>
            <p>
              <RevealCopy text={p.caseStudy.result || p.summary} />
            </p>
          </section>
        </div>
        <p className="case-note">{p.note && <RevealCopy text={p.note} />}</p>
        <div className="case-links">
          {p.url && (
            <a href={p.url} target="_blank" rel="noreferrer">
              {p.url.includes("github.com") ? "View repository" : "Visit project"}
            </a>
          )}
          {p.resource && (
            <a href={p.resource} target="_blank" rel="noreferrer">
              {p.resourceLabel || "Project resource"}
            </a>
          )}
          {p.archive && (
            <a href={p.archive} target="_blank" rel="noreferrer">
              Original project folder
            </a>
          )}
          <Link href="/projects">All projects</Link>
        </div>
      </article>
    </PageShell>
  );
}
