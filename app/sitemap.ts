import type { MetadataRoute } from "next";
import { getMotifs } from "@/lib/motifs";
import { sitemapPaths } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapPaths(getMotifs()).map((path) => ({ url: absoluteUrl(path) }));
}
