import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // Nothing behind the bag or checkout is worth indexing, and the API is not for crawlers.
    rules: { userAgent: "*", allow: "/", disallow: ["/bag", "/checkout/", "/api/"] },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
