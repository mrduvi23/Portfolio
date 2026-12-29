"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { BrandMarquee } from "@/components/home/BrandMarquee";
import { HomeBrandLabel } from "@/components/home/HomeBrandLabel";
import { HomeHeroActions } from "@/components/home/HomeHeroActions";
import { HomeHeroEntrance } from "@/components/home/HomeHeroEntrance";
import {
  HomeHeroSupportProvider,
  type HeroSupportFade,
} from "@/components/home/HomeHeroSupport";
import { LineMaskReveal } from "@/components/home/LineMaskReveal";
import { PageGrid } from "@/components/PageLayout";
import { intro } from "@/lib/content";
import { prefersReducedMotion } from "@/lib/hero-entrance";
import "./home-hero.css";

const SUPPORT_FADE_MS = 200;

export function HomeHero() {
  const anchorRef = useRef<HTMLDivElement>(null);
  const fadeStartedRef = useRef(false);
  const [fade, setFade] = useState<HeroSupportFade>("ssr");

  useLayoutEffect(() => {
    setFade(prefersReducedMotion() ? "settled" : "pending");
  }, []);

  const onHeadlineRevealStart = useCallback((lastLineDelayMs: number) => {
    if (fadeStartedRef.current || prefersReducedMotion()) return;
    fadeStartedRef.current = true;
    window.setTimeout(() => {
      if (prefersReducedMotion()) {
        setFade("settled");
        return;
      }
      setFade("in");
      window.setTimeout(() => setFade("settled"), SUPPORT_FADE_MS + 40);
    }, lastLineDelayMs);
  }, []);

  const supportFade = fade === "ssr" ? undefined : fade;

  return (
    <PageGrid className="items-end gap-y-8 min-[764px]:gap-y-0">
      <HomeHeroEntrance anchorRef={anchorRef}>
        <HomeHeroSupportProvider fade={fade}>
          <div
            ref={anchorRef}
            className="col-span-2 flex w-full max-w-[608px] flex-col gap-2 min-[764px]:col-span-6 min-[764px]:max-w-none"
          >
            <div className="flex flex-col gap-8">
              <LineMaskReveal
                text={intro.headline}
                className="home-hero-h1 type-h1 text-[var(--color-heading)]"
                breakAfterWord={5}
                breakClassName="home-hero-h1-break"
                durationMs={1200}
                onRevealStart={onHeadlineRevealStart}
              />
              <p
                className="hero-support type-label max-w-[568px] text-[var(--color-body)]"
                data-fade={supportFade}
              >
                {intro.body}
              </p>
            </div>

            <HomeHeroActions />
          </div>

          <div className="col-span-2 flex w-full min-w-0 flex-col gap-4 min-[764px]:col-start-8 min-[764px]:col-span-5 min-[764px]:flex-row min-[764px]:flex-nowrap min-[764px]:items-center">
            <HomeBrandLabel />
            <BrandMarquee />
          </div>
        </HomeHeroSupportProvider>
      </HomeHeroEntrance>
    </PageGrid>
  );
}
