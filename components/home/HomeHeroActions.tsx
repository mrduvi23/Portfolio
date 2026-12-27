"use client";

import { ArrowDiagonalIcon } from "@/components/icons/ArrowDiagonalIcon";
import { CtaHoverAnchor } from "@/components/CtaHoverFill";
import { CTA_BUTTON_TYPE, DownloadCvButton } from "@/components/DownloadCvButton";
import { useHomeRise } from "@/hooks/useHomeRise";
import { CV_RISE_DELAY_MS, TALK_RISE_DELAY_MS } from "@/lib/hero-entrance";
import "./home-entrance.css";

const TALK_HREF = "mailto:davidarrebacorral@gmail.com";

export function HomeHeroActions() {
  const talk = useHomeRise<HTMLAnchorElement>({
    delayMs: TALK_RISE_DELAY_MS,
    mode: "hero",
  });
  const cv = useHomeRise<HTMLAnchorElement>({
    delayMs: CV_RISE_DELAY_MS,
    mode: "hero",
  });

  return (
    <div className="home-hero-actions">
      <CtaHoverAnchor
        ref={talk.ref}
        href={TALK_HREF}
        variant="primary"
        className={`home-hero-talk home-rise ${CTA_BUTTON_TYPE}`}
        data-rise={talk.rise}
        style={talk.style}
      >
        Let&apos;s talk
        <ArrowDiagonalIcon className="shrink-0" />
      </CtaHoverAnchor>
      <DownloadCvButton
        buttonRef={cv.ref}
        className="home-rise"
        data-rise={cv.rise}
        style={cv.style}
      />
    </div>
  );
}
