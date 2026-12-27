"use client";

import { Fragment, useRef } from "react";
import { DownloadCvButton } from "@/components/DownloadCvButton";
import { EntranceReady } from "@/components/EntranceReady";
import { IridescentTextReveal } from "@/components/IridescentTextReveal";
import { LineMaskReveal } from "@/components/home/LineMaskReveal";
import { PageGrid } from "@/components/PageLayout";
import { about } from "@/lib/about";

const EMPLOYMENT_VIEWPORT_THRESHOLD = 0.2;
const DATE_STAGGER_MS = 100;

export function AboutEmploymentHistory() {
  const anchorRef = useRef<HTMLDivElement>(null);

  return (
    <EntranceReady
      anchorRef={anchorRef}
      threshold={EMPLOYMENT_VIEWPORT_THRESHOLD}
    >
      <PageGrid className="gap-y-tight min-[764px]:items-baseline min-[764px]:gap-y-0">
        <div
          ref={anchorRef}
          className="col-span-2 min-[764px]:col-span-5"
        >
          <LineMaskReveal
            as="h2"
            text="Employment history"
            className="type-h2 text-pretty text-[var(--color-heading)]"
          />
        </div>
        <div className="col-span-2 min-[764px]:col-span-7 min-[764px]:col-start-6">
          <div className="grid grid-cols-[max-content_1fr] items-baseline gap-x-10 gap-y-10 min-[764px]:hidden">
            {about.employment.map((job, index) => (
              <Fragment key={`${job.period}-${job.company}-mobile`}>
                <IridescentTextReveal
                  text={job.period}
                  delayMs={index * DATE_STAGGER_MS}
                  className="type-caption shrink-0 tabular-nums"
                />
                <div className="flex min-w-0 flex-col gap-2">
                  <p className="type-h4 text-[var(--color-heading)]">{job.company}</p>
                  <p className="type-body">{job.role}</p>
                </div>
              </Fragment>
            ))}
            <DownloadCvButton />
          </div>

          <div className="hidden min-[764px]:flex min-[764px]:flex-col min-[764px]:gap-10">
            {about.employment.map((job, index) => (
              <div
                key={`${job.period}-${job.company}`}
                className="flex flex-row items-baseline gap-8 min-[1025px]:grid min-[1025px]:grid-cols-7 min-[1025px]:items-baseline min-[1025px]:gap-x-0"
              >
                <IridescentTextReveal
                  text={job.period}
                  delayMs={index * DATE_STAGGER_MS}
                  className="type-caption shrink-0 tabular-nums min-[764px]:min-w-[178px] min-[1025px]:col-span-2 min-[1025px]:min-w-0"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-2 min-[1025px]:col-span-5">
                  <p className="type-h4 text-[var(--color-heading)]">{job.company}</p>
                  <p className="type-body">{job.role}</p>
                </div>
              </div>
            ))}
            <DownloadCvButton />
          </div>
        </div>
      </PageGrid>
    </EntranceReady>
  );
}
