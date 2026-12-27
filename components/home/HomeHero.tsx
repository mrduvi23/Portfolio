import { ArrowDiagonalIcon } from "@/components/icons/ArrowDiagonalIcon";
import { DownloadIcon } from "@/components/icons/DownloadIcon";
import { BrandMarquee } from "@/components/home/BrandMarquee";
import { about } from "@/lib/about";
import { intro } from "@/lib/content";
import "./home-hero.css";

const TALK_HREF = "mailto:davidarrebacorral@gmail.com";

const HERO_BUTTON_TYPE =
  "inline-flex items-center gap-1 rounded-[2px] py-[4px] pl-[12px] pr-[8px] text-[16px] font-medium leading-[1.5] tracking-[-0.015em] outline-offset-4 transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-primitives-grey-70)]";

export function HomeHero() {
  return (
    <section className="flex flex-col gap-10 min-[1025px]:flex-row min-[1025px]:items-end min-[1025px]:justify-between min-[1025px]:gap-8">
      <div className="flex w-full max-w-[608px] flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h1 className="max-w-[384px] text-[29px] font-medium leading-[36px] tracking-[-0.01em] text-[var(--color-heading)]">
            {intro.headline}
          </h1>
          <p className="max-w-[568px] text-[16px] leading-[1.5] text-[var(--color-body)] [font-weight:var(--font-weight-regular)]">
            {intro.body}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <a href={TALK_HREF} className={`home-hero-talk ${HERO_BUTTON_TYPE}`}>
            Let&apos;s talk
            <ArrowDiagonalIcon className="shrink-0" />
          </a>
          <a
            href={about.cvHref}
            download="David Arreba - CV.pdf"
            className={`home-hero-cv ${HERO_BUTTON_TYPE}`}
          >
            Download cv
            <DownloadIcon className="shrink-0" />
          </a>
        </div>
      </div>

      <div className="flex w-full min-w-0 flex-col gap-4 min-[764px]:flex-row min-[764px]:items-end min-[1025px]:flex-1">
        <p className="w-[192px] shrink-0 text-[16px] font-medium leading-[1.5] tracking-[-0.015em] text-[var(--color-body)]">
          Worked with top brands around the world
        </p>
        <BrandMarquee />
      </div>
    </section>
  );
}
