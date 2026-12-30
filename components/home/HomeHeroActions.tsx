"use client";

import { CtaHoverAnchor } from "@/components/CtaHoverFill";
import { ArrowDiagonalIcon } from "@/components/icons/ArrowDiagonalIcon";
import { CTA_BUTTON_TYPE, DownloadCvButton } from "@/components/DownloadCvButton";
import { useHeroSupportFade } from "@/components/home/HomeHeroSupport";

const TALK_HREF = "mailto:davidarrebacorral@gmail.com";

export function HomeHeroActions() {
  const fade = useHeroSupportFade();
  const supportFade = fade === "ssr" ? undefined : fade;

  return (
    <div className="home-hero-actions">
      <CtaHoverAnchor
        href={TALK_HREF}
        variant="primary"
        className={`home-hero-talk hero-support ${CTA_BUTTON_TYPE}`}
        data-fade={supportFade}
      >
        Send me a message
        <ArrowDiagonalIcon className="shrink-0" />
      </CtaHoverAnchor>
      <DownloadCvButton className="hero-support" data-fade={supportFade} />
    </div>
  );
}
