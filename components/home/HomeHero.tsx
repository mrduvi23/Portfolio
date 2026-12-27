import { ArrowDiagonalIcon } from "@/components/icons/ArrowDiagonalIcon";
import { CtaHoverAnchor } from "@/components/CtaHoverFill";
import { CTA_BUTTON_TYPE, DownloadCvButton } from "@/components/DownloadCvButton";
import { BrandMarquee } from "@/components/home/BrandMarquee";
import { IridescentTextReveal } from "@/components/IridescentTextReveal";
import { PageGrid } from "@/components/PageLayout";
import { intro } from "@/lib/content";
import "./home-hero.css";

const TALK_HREF = "mailto:davidarrebacorral@gmail.com";

export function HomeHero() {
  return (
    <PageGrid className="items-end gap-y-8 min-[764px]:gap-y-0">
      <div className="col-span-2 flex w-full max-w-[608px] flex-col gap-2 min-[764px]:col-span-6 min-[764px]:max-w-none min-[764px]:gap-5">
        <div className="flex flex-col gap-8 min-[764px]:gap-2">
          <h1 className="type-h1 text-balance text-[var(--color-heading)]">
            {intro.headline}
          </h1>
          <IridescentTextReveal
            text={intro.body}
            className="type-body max-w-[568px] text-[var(--color-body)]"
          />
        </div>

        <div className="home-hero-actions">
          <CtaHoverAnchor
            href={TALK_HREF}
            variant="primary"
            className={`home-hero-talk ${CTA_BUTTON_TYPE}`}
          >
            Let&apos;s talk
            <ArrowDiagonalIcon className="shrink-0" />
          </CtaHoverAnchor>
          <DownloadCvButton />
        </div>
      </div>

      <div className="col-span-2 flex w-full min-w-0 flex-col gap-4 min-[764px]:col-start-8 min-[764px]:col-span-5 min-[764px]:flex-row min-[764px]:flex-nowrap min-[764px]:items-end">
        <p className="type-section-label shrink-0 text-[var(--color-body)]">
          Top brands{" "}
          <br className="hidden min-[764px]:inline" />
          I’ve designed for
        </p>
        <BrandMarquee />
      </div>
    </PageGrid>
  );
}
