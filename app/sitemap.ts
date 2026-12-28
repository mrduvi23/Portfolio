import type { MetadataRoute } from "next";
import { site } from "@/lib/content";

const routes = ["/", "/about", "/work/ds-brands", "/work/zone", "/work/uci"];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((path) => ({
    url: `${site.url}${path === "/" ? "" : path}`,
    lastModified: new Date(),
  }));
}
