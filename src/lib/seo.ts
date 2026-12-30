import type { Metadata } from "next";
import { preferredPersonPhoto } from "@/data/desk-content";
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
    },
  ],
};
