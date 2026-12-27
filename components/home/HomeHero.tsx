import { ArrowDiagonalIcon } from "@/components/icons/ArrowDiagonalIcon";
import { CTA_BUTTON_TYPE, DownloadCvButton } from "@/components/DownloadCvButton";
import { BrandMarquee } from "@/components/home/BrandMarquee";
import { PageGrid } from "@/components/PageLayout";
import { intro } from "@/lib/content";
import "./home-hero.css";

const TALK_HREF = "mailto:davidarrebacorral@gmail.com";

export function HomeHero() {
  return (
    <PageGrid className="items-end gap-y-10 min-[764px]:gap-y-0">
      <div className="col-span-2 flex w-full max-w-[608px] flex-col gap-5 min-[764px]:col-span-6 min-[764px]:max-w-none">
        <div className="flex flex-col gap-2">
          <h1 className="max-w-[384px] text-[29px] font-medium leading-[36px] tracking-[-0.01em] text-[var(--color-heading)]">
            {intro.headline}
          </h1>
          <p className="max-w-[568px] text-[16px] leading-[1.5] text-[var(--color-body)] [font-weight:var(--font-weight-regular)]">
            {intro.body}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <a href={TALK_HREF} className={`home-hero-talk ${CTA_BUTTON_TYPE}`}>
            Let&apos;s talk
            <ArrowDiagonalIcon className="shrink-0" />
          </a>
          <DownloadCvButton />
        </div>
      </div>

      <div className="col-span-2 flex w-full min-w-0 flex-col gap-4 min-[764px]:col-start-8 min-[764px]:col-span-5 min-[764px]:flex-row min-[764px]:flex-nowrap min-[764px]:items-end">
        <p className="shrink-0 text-[16px] font-medium leading-[1.5] tracking-[-0.015em] text-[var(--color-body)]">
          Top brands
          <br />
          I’ve designed for
        </p>
        <BrandMarquee />
      </div>
    </PageGrid>
  );
}
