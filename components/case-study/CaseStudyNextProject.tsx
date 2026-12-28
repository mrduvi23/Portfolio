"use client";

import { useEffect, useRef } from "react";
import { CtaHoverAnchor } from "@/components/CtaHoverFill";
import { CTA_BUTTON_TYPE } from "@/components/DownloadCvButton";
import { ArrowDiagonalIcon } from "@/components/icons/ArrowDiagonalIcon";
import { caseStudyContentSpan, PageGrid } from "@/components/PageLayout";
import { TransitionLink } from "@/components/TransitionLink";
import { getNextPublishedCaseStudy } from "@/lib/case-studies";
import "@/components/home/home-hero.css";
import "@/components/case-study/case-study-next.css";

const TALK_HREF = "mailto:davidarrebacorral@gmail.com";
const FILL_ACTIVE_CLASS = "is-next-fill-active";
const FILL_SETTLED_CLASS = "is-next-fill-settled";
const FILL_LEAVING_CLASS = "is-next-fill-leaving";
const FILL_SETTLE_MS = 720;
const FILL_LEAVE_MS = 720;

function canUseDirectionalFill() {
  return (
    window.matchMedia("(hover: hover)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function setFillMetrics(
  wrap: HTMLElement,
  clientX: number,
  clientY: number,
) {
  const rect = wrap.getBoundingClientRect();
  const width = rect.width || 1;
  const height = rect.height || 1;
  const x = Math.min(100, Math.max(0, ((clientX - rect.left) / width) * 100));
  const y = Math.min(100, Math.max(0, ((clientY - rect.top) / height) * 100));
  // Wave masks sit inside the blob square, so oversize it until the far edge is covered.
  const size = Math.ceil(Math.hypot(width, height) * 3.2);
  wrap.style.setProperty("--fx", `${x}%`);
  wrap.style.setProperty("--fy", `${y}%`);
  wrap.style.setProperty("--fill-size", `${size}px`);
}

export function CaseStudyNextProject({ slug }: { slug: string }) {
  const next = getNextPublishedCaseStudy(slug);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const wrapRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const link = linkRef.current;
    const wrap = wrapRef.current;
    if (!link || !wrap) return;

    const hoverMq = window.matchMedia("(hover: hover)");
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let settleTimer = 0;
    let leaveTimer = 0;

    const clearSettle = () => {
      window.clearTimeout(settleTimer);
      link.classList.remove(FILL_SETTLED_CLASS);
    };

    const clearLeave = () => {
      window.clearTimeout(leaveTimer);
      link.classList.remove(FILL_LEAVING_CLASS);
    };

    const activateFromPoint = (clientX: number, clientY: number) => {
      clearLeave();
      clearSettle();
      setFillMetrics(wrap, clientX, clientY);
      link.classList.add(FILL_ACTIVE_CLASS);
      settleTimer = window.setTimeout(() => {
        if (link.classList.contains(FILL_ACTIVE_CLASS)) {
          link.classList.add(FILL_SETTLED_CLASS);
        }
      }, FILL_SETTLE_MS);
    };

    const deactivateFromPoint = (clientX: number, clientY: number) => {
      clearSettle();
      window.clearTimeout(leaveTimer);
      setFillMetrics(wrap, clientX, clientY);
      link.classList.add(FILL_LEAVING_CLASS);
      link.classList.remove(FILL_ACTIVE_CLASS);
      leaveTimer = window.setTimeout(() => {
        link.classList.remove(FILL_LEAVING_CLASS);
      }, FILL_LEAVE_MS);
    };

    const onEnter = (event: PointerEvent) => {
      if (!canUseDirectionalFill() || event.pointerType !== "mouse") return;
      activateFromPoint(event.clientX, event.clientY);
    };

    const onLeave = (event: PointerEvent) => {
      if (!canUseDirectionalFill() || event.pointerType !== "mouse") return;
      deactivateFromPoint(event.clientX, event.clientY);
    };

    const onFocus = () => {
      if (!canUseDirectionalFill() || !link.matches(":focus-visible")) return;
      const rect = wrap.getBoundingClientRect();
      activateFromPoint(rect.left, rect.top + rect.height / 2);
    };

    const onBlur = () => {
      if (!canUseDirectionalFill()) return;
      const rect = wrap.getBoundingClientRect();
      deactivateFromPoint(rect.left, rect.top + rect.height / 2);
    };

    const syncListeners = () => {
      link.removeEventListener("pointerenter", onEnter);
      link.removeEventListener("pointerleave", onLeave);
      link.removeEventListener("focus", onFocus);
      link.removeEventListener("blur", onBlur);
      clearSettle();
      clearLeave();
      link.classList.remove(FILL_ACTIVE_CLASS);

      if (!canUseDirectionalFill()) return;

      link.addEventListener("pointerenter", onEnter);
      link.addEventListener("pointerleave", onLeave);
      link.addEventListener("focus", onFocus);
      link.addEventListener("blur", onBlur);
    };

    syncListeners();
    hoverMq.addEventListener("change", syncListeners);
    reduceMq.addEventListener("change", syncListeners);

    return () => {
      hoverMq.removeEventListener("change", syncListeners);
      reduceMq.removeEventListener("change", syncListeners);
      link.removeEventListener("pointerenter", onEnter);
      link.removeEventListener("pointerleave", onLeave);
      link.removeEventListener("focus", onFocus);
      link.removeEventListener("blur", onBlur);
      clearSettle();
      clearLeave();
      link.classList.remove(FILL_ACTIVE_CLASS);
    };
  }, [next?.slug]);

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
            ref={linkRef}
            href={`/work/${next.slug}`}
            className="case-study-next__link flex flex-col gap-1"
          >
            <span ref={wrapRef} className="case-study-next__title-wrap">
              <h2 className="case-study-next__title type-h2 text-pretty">
                {next.title}
              </h2>
              <span className="case-study-next__fill" aria-hidden="true">
                <span className="case-study-next__blob case-study-next__blob--blue" />
                <span className="case-study-next__blob case-study-next__blob--lavender" />
                <span className="case-study-next__blob case-study-next__blob--rose" />
                <span className="case-study-next__blob case-study-next__blob--peach" />
                <span className="case-study-next__blob case-study-next__blob--solid" />
              </span>
            </span>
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
