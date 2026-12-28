"use client";

import { CtaHoverAnchor } from "@/components/CtaHoverFill";
import { CTA_BUTTON_TYPE } from "@/components/DownloadCvButton";
import { ArrowDiagonalIcon } from "@/components/icons/ArrowDiagonalIcon";
import { caseStudyContentSpan, PageGrid } from "@/components/PageLayout";
import { TransitionLink } from "@/components/TransitionLink";
import { getNextPublishedCaseStudy } from "@/lib/case-studies";
import "@/components/home/home-hero.css";

const TALK_HREF = "mailto:davidarrebacorral@gmail.com";

export function CaseStudyNextProject({ slug }: { slug: string }) {
  const next = getNextPublishedCaseStudy(slug);
  if (!next) return null;

  return (
    <PageGrid>
      <section
        className={`${caseStudyContentSpan} case-study-next mt-section flex flex-col gap-8 border-t border-[var(--color-border)] pt-section min-[764px]:flex-row min-[764px]:items-end min-[764px]:justify-between`}
      >
        <div className="flex min-w-0 flex-col gap-2">
          <p className="type-section-label text-[var(--color-body)]">
            Next project
          </p>
          <TransitionLink
            href={`/work/${next.slug}`}
            className="group flex flex-col gap-1"
          >
            <h2 className="type-h2 text-pretty text-[var(--color-heading)] transition-colors group-hover:text-[var(--color-body)] group-focus-visible:text-[var(--color-body)]">
              {next.title}
            </h2>
            <p className="type-body">{next.meta}</p>
          </TransitionLink>
        </div>

        <CtaHoverAnchor
          href={TALK_HREF}
          variant="primary"
          className={`home-hero-talk w-fit ${CTA_BUTTON_TYPE}`}
        >
          Let&apos;s talk
          <ArrowDiagonalIcon className="shrink-0" />
        </CtaHoverAnchor>
      </section>
    </PageGrid>
  );
}
