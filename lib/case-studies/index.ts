import { dsBrandsCaseStudy } from "@/lib/case-studies/ds-brands";
import { infraredCaseStudy } from "@/lib/case-studies/infrared";
import { uciCaseStudy } from "@/lib/case-studies/uci";
import type { CaseStudyContent } from "@/lib/case-studies/types";
import { getProjectBySlug, projects } from "@/lib/content";

const caseStudies: Record<string, CaseStudyContent> = {
  [dsBrandsCaseStudy.slug]: dsBrandsCaseStudy,
  [infraredCaseStudy.slug]: infraredCaseStudy,
  [uciCaseStudy.slug]: uciCaseStudy,
};

export function getCaseStudyBySlug(slug: string): CaseStudyContent | undefined {
  return caseStudies[slug];
}

export function hasCaseStudyPage(slug: string): boolean {
  return slug in caseStudies;
}

/** Published case studies in Home order, skipping Coming soon projects. */
export function getPublishedCaseStudies() {
  return projects.filter(
    (project) =>
      hasCaseStudyPage(project.slug) &&
      !("comingSoon" in project && project.comingSoon),
  );
}

export function getNextPublishedCaseStudy(slug: string) {
  const published = getPublishedCaseStudies();
  const index = published.findIndex((project) => project.slug === slug);
  if (index < 0 || published.length === 0) return undefined;

  const next = published[(index + 1) % published.length];
  const study = getCaseStudyBySlug(next.slug);
  const project = getProjectBySlug(next.slug);

  return {
    slug: next.slug,
    title: study?.title ?? project?.title ?? next.title,
    meta: next.meta,
  };
}
