import { BrandMarquee } from "@/components/home/BrandMarquee";
import { HomeHeroActions } from "@/components/home/HomeHeroActions";
import { HomeHeroEntrance } from "@/components/home/HomeHeroEntrance";
import { HomeRise } from "@/components/home/HomeRise";
import { LineMaskReveal } from "@/components/home/LineMaskReveal";
import { IridescentTextReveal } from "@/components/IridescentTextReveal";
import { PageGrid } from "@/components/PageLayout";
import { intro } from "@/lib/content";
import {
  MARQUEE_LABEL_DELAY_MS,
  SUBTITLE_DELAY_MS,
} from "@/lib/hero-entrance";
import "./home-hero.css";

export function HomeHero() {
  return (
    <HomeHeroEntrance>
      <PageGrid className="items-end gap-y-8 min-[764px]:gap-y-0">
        <div
          data-home-hero-anchor=""
          className="col-span-2 flex w-full max-w-[608px] flex-col gap-2 min-[764px]:col-span-6 min-[764px]:max-w-none"
        >
          <div className="flex flex-col gap-8">
            <LineMaskReveal
              text={intro.headline}
              className="type-h1 text-balance text-[var(--color-heading)]"
            />
            <IridescentTextReveal
              text={intro.body}
              delayMs={SUBTITLE_DELAY_MS}
              className="type-body max-w-[568px] text-[var(--color-body)]"
            />
          </div>

          <HomeHeroActions />
        </div>

        <div className="col-span-2 flex w-full min-w-0 flex-col gap-4 min-[764px]:col-start-8 min-[764px]:col-span-5 min-[764px]:flex-row min-[764px]:flex-nowrap min-[764px]:items-end">
          <HomeRise
            as="p"
            delayMs={MARQUEE_LABEL_DELAY_MS}
            className="type-section-label shrink-0 text-[var(--color-body)]"
          >
            Top brands{" "}
            <br className="hidden min-[764px]:inline" />
            I’ve designed for
          </HomeRise>
          <BrandMarquee />
        </div>
      </PageGrid>
    </HomeHeroEntrance>
  );
}
