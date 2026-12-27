"use client";

import { useRef } from "react";
import { BrandMarquee } from "@/components/home/BrandMarquee";
import { HomeHeroActions } from "@/components/home/HomeHeroActions";
import { HomeHeroEntrance } from "@/components/home/HomeHeroEntrance";
import { LineMaskReveal } from "@/components/home/LineMaskReveal";
import { IridescentTextReveal } from "@/components/IridescentTextReveal";
import { PageGrid } from "@/components/PageLayout";
import { intro } from "@/lib/content";
import "./home-hero.css";

export function HomeHero() {
  const anchorRef = useRef<HTMLDivElement>(null);

  return (
    <PageGrid className="items-end gap-y-8 min-[764px]:gap-y-0">
      <HomeHeroEntrance anchorRef={anchorRef}>
        <div
          ref={anchorRef}
          className="col-span-2 flex w-full max-w-[608px] flex-col gap-2 min-[764px]:col-span-6 min-[764px]:max-w-none min-[764px]:gap-5"
        >
          <div className="flex flex-col gap-8 min-[764px]:gap-2">
            <LineMaskReveal
              text={intro.headline}
              className="type-h1 text-balance text-[var(--color-heading)]"
            />
            <IridescentTextReveal
              text={intro.body}
              delayMs={180}
              className="type-body max-w-[568px] text-[var(--color-body)]"
            />
          </div>

          <HomeHeroActions />
        </div>

        <div className="col-span-2 flex w-full min-w-0 flex-col gap-4 min-[764px]:col-start-8 min-[764px]:col-span-5 min-[764px]:flex-row min-[764px]:flex-nowrap min-[764px]:items-end">
          <p className="type-section-label shrink-0 text-[var(--color-body)]">
            Top brands{" "}
            <br className="hidden min-[764px]:inline" />
            I’ve designed for
          </p>
          <BrandMarquee />
        </div>
      </HomeHeroEntrance>
    </PageGrid>
  );
}
