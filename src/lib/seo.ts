import type { Metadata } from "next";
import { deskProjects, deskWriting, preferredPersonPhoto } from "@/data/desk-content";
import { portfolio, type Project } from "@/data/portfolio";
export const siteUrl = "https://cathportfolio.vercel.app";
export const siteTitle = "Catherine (Cath) Notado | IT Student, Data & Code";
export const shareImage = {
  url: siteUrl + "/og/cath-portfolio-v3.png",
  width: 1200,
  height: 630,
  alt: "Screenshot of Catherine (Cath) Notado’s portfolio: What if, into what works, with her interactive desk and photographs.",
};
export const siteDescription =
  "Catherine Notado (Cath) is an IT student at Rizal Technological University, based in Quezon City, Philippines. Her work spans business technology, data analytics, AI & automation, and software development.";

const personId = siteUrl + "/#person";
// Highlight the explicitly named certifications; do not label training as certification.
const profileCertificationNames = new Set([
  "DataCamp · Certified Data Science Associate",
  "DataCamp · Certified Data Analyst Associate",
  "Oracle · Oracle Fusion AI Foundation Associate",
]);
const profileCredentials = portfolio.certifications
  .filter(([name]) => profileCertificationNames.has(name))
  .map(([name]) => ({ "@type": "EducationalOccupationalCredential", name }));

function projectEntity(project: Project) {
  const url = siteUrl + "/projects/" + project.id;
  return {
    "@type": "CreativeWork",
    "@id": url + "#project",
    url,
    name: project.title,
    description: project.summary,
    // Contribution includes QA and event leadership, not just software authorship.
    contributor: { "@type": "Person", "@id": personId, name: "Catherine Notado", url: siteUrl },
    creditText: "My role: " + project.role,
    keywords: project.tech,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
      ...(project.url ? { relatedLink: project.url } : {}),
    },
  };
}

export const projectsData = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  "@id": siteUrl + "/projects#collection",
  url: siteUrl + "/projects",
  name: "Work | Catherine Notado",
  about: { "@id": personId },
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: deskProjects.length,
    itemListElement: deskProjects.map((project, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: projectEntity(project),
    })),
  },
};

export function projectData(project: Project) {
  return { "@context": "https://schema.org", ...projectEntity(project) };
}
export function pageMetadata(title: string, description: string, path: string): Metadata {
  const url = new URL(path || "/", siteUrl).href;
  const fullTitle = path === "" || path === "/" ? siteTitle : title + " | Catherine Notado";
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: "Catherine Notado",
      locale: "en_PH",
      url,
      title: fullTitle,
      description,
      images: [shareImage],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [{ url: shareImage.url, alt: shareImage.alt }],
    },
  };
}
export const profileData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": siteUrl + "/#website",
      url: siteUrl,
      name: "Catherine Notado",
      alternateName: "Cath Notado",
      inLanguage: "en-PH",
      publisher: { "@id": siteUrl + "/#person" },
    },
    {
      "@type": "ProfilePage",
      "@id": siteUrl + "/#profile",
      url: siteUrl,
      name: siteTitle,
      description: siteDescription,
      isPartOf: { "@id": siteUrl + "/#website" },
      mainEntity: { "@id": siteUrl + "/#person" },
      primaryImageOfPage: { "@type": "ImageObject", url: shareImage.url, width: 1200, height: 630 },
      mentions: deskWriting.map((article) => ({ "@id": article.url + "#article" })),
    },
    {
      "@type": "Person",
      "@id": siteUrl + "/#person",
      name: "Catherine Notado",
      alternateName: "Cath Notado",
      url: siteUrl,
      image: siteUrl + preferredPersonPhoto.src,
      description: siteDescription,
      affiliation: { "@type": "CollegeOrUniversity", name: "Rizal Technological University" },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Quezon City",
        addressCountry: "PH",
      },
      knowsAbout: [
        "Business Technology",
        "Data Analytics",
        "AI & Automation",
        "Software Development",
      ],
      sameAs: [
        "https://github.com/athycc",
        "https://www.linkedin.com/in/catherine-notado-679a29246/",
      ],
      hasCredential: profileCredentials,
    },
    ...deskWriting.map((article) => ({
      "@type": "Article",
      "@id": article.url + "#article",
      url: article.url,
      headline: article.title,
      author: { "@id": personId },
      isAccessibleForFree: true,
    })),
  ],
};
