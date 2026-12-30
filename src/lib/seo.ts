import type { Metadata } from "next";
export const siteUrl = "https://cathportfolio.vercel.app";
export const shareImage = {
  url: siteUrl + "/og/cath-portfolio-v3.png",
  width: 1200,
  height: 630,
  alt: "Screenshot of Cath Notado’s portfolio: What if, into what works, with her interactive desk and photographs.",
};
export const siteDescription =
  "IT student and community builder connecting business technology, data analytics, AI & automation, and software development. Based in Quezon City, Philippines.";
export function pageMetadata(title: string, description: string, path: string): Metadata {
  const url = new URL(path || "/", siteUrl).href;
  const fullTitle =
    title === "Cath Notado — What if, into what works." ? title : title + " | Cath Notado";
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: "Cath Notado",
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
  "@type": "ProfilePage",
  url: siteUrl,
  name: "Cath Notado — What if, into what works.",
  description: siteDescription,
  primaryImageOfPage: { "@type": "ImageObject", url: shareImage.url, width: 1200, height: 630 },
  mainEntity: {
    "@type": "Person",
    name: "Cath Notado",
    alternateName: "Catherine Notado",
    url: siteUrl,
    description: siteDescription,
    sameAs: [
      "https://github.com/athycc",
      "https://www.linkedin.com/in/catherine-notado-679a29246/",
    ],
  },
};
