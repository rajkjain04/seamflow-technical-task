import type { MetadataRoute } from "next";

// A demonstration deployment: keep every route out of search indexes.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
