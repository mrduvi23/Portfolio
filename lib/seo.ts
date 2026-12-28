import type { Metadata } from "next";
import { site } from "@/lib/content";

export function pageMetadata({
  title,
  description,
  path,
  robots,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  robots?: Metadata["robots"];
  absoluteTitle?: boolean;
}): Metadata {
  const url = `${site.url}${path === "/" ? "" : path}`;
  const socialTitle = absoluteTitle ? title : `${title} — ${site.name}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    openGraph: {
      type: "website",
      locale: "en_US",
      url,
      siteName: site.name,
      title: socialTitle,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
    },
    ...(robots ? { robots } : {}),
  };
}
