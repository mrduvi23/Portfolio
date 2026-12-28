"use client";

import { useEffect, useState } from "react";
import { CtaHoverAnchor } from "@/components/CtaHoverFill";
import { ArrowDiagonalIcon } from "@/components/icons/ArrowDiagonalIcon";
import { CTA_BUTTON_TYPE, DownloadCvButton } from "@/components/DownloadCvButton";
import { useHomeHeroEntranceReady } from "@/components/home/HomeHeroEntrance";
import { prefersReducedMotion } from "@/lib/hero-entrance";

const TALK_HREF = "mailto:davidarrebacorral@gmail.com";

export function HomeHeroActions() {
  const entranceReady = useHomeHeroEntranceReady();
  const [phase, setPhase] = useState<"ssr" | "pending" | "in" | "settled">(
    "ssr",
  );

  useEffect(() => {
    if (prefersReducedMotion()) {
      setPhase("settled");
      return;
    }
    setPhase("pending");
  }, []);

  useEffect(() => {
    if (entranceReady !== true || phase !== "pending" || prefersReducedMotion())
      return;
    setPhase("in");
  }, [entranceReady, phase]);

  useEffect(() => {
    if (phase !== "in") return;
    const timeoutId = window.setTimeout(() => setPhase("settled"), 440 + 750 + 40);
    return () => window.clearTimeout(timeoutId);
  }, [phase]);

  const rise = phase === "ssr" ? undefined : phase;

  return (
    <div className="home-hero-actions">
      <CtaHoverAnchor
        href={TALK_HREF}
        variant="primary"
        className={`home-hero-talk hero-rise ${CTA_BUTTON_TYPE}`}
        data-rise={rise}
        style={{ ["--hero-rise-delay" as string]: "320ms" }}
      >
        Send me a message
        <ArrowDiagonalIcon className="shrink-0" />
      </CtaHoverAnchor>
      <DownloadCvButton
        className="hero-rise"
        data-rise={rise}
        style={{ ["--hero-rise-delay" as string]: "440ms" }}
      />
    </div>
  );
}
