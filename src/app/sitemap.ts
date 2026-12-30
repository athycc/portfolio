import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";
import { portfolio } from "@/data/portfolio";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/projects",
    "/life",
    "/contact",
    ...portfolio.projects.map((p) => "/projects/" + p.id),
  ].map((path) => ({ url: siteUrl + path }));
}
