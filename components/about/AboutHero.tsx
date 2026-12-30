"use client";

import { useRef } from "react";
import { AboutPortraitReveal } from "@/components/about/AboutPortraitReveal";
import { EntranceReady } from "@/components/EntranceReady";
import { TextReveal } from "@/components/TextReveal";
import { LineMaskReveal } from "@/components/home/LineMaskReveal";
import { LoadingImage as Image } from "@/components/media/MediaLoader";
import { PageGrid } from "@/components/PageLayout";
import { about } from "@/lib/about";
import { assets } from "@/lib/assets";

export function AboutHero() {
  const anchorRef = useRef<HTMLDivElement>(null);

  return (
    <EntranceReady anchorRef={anchorRef}>
      <PageGrid className="gap-y-tight min-[764px]:items-center min-[764px]:gap-y-0">
        <div
          ref={anchorRef}
          className="col-span-2 w-full min-[764px]:col-span-5 min-[764px]:col-start-1"
        >
          <div className="rhythm-snap">
          <AboutPortraitReveal className="about-portrait-media relative aspect-[341/433] w-full overflow-hidden rounded-[2px] min-[764px]:aspect-[571/723]">
            <Image
              src={assets.aboutPortrait}
              alt="David Arreba"
              fill
              className="object-cover"
              sizes="(max-width:763px) calc(100vw - 32px), (max-width:1279px) 42vw, 571px"
              priority
            />
          </AboutPortraitReveal>
          </div>
        </div>

        <div
          className="hidden min-[764px]:col-span-1 min-[764px]:col-start-6"
          aria-hidden
        />

        <div className="col-span-2 flex w-full flex-col gap-16 min-[764px]:col-span-6 min-[764px]:col-start-7 min-[764px]:self-center min-[764px]:grid min-[764px]:grid-cols-6 min-[764px]:gap-y-16">
          <LineMaskReveal
            text={about.headline}
            className="type-h1 w-full min-w-0 text-[var(--color-heading)] min-[764px]:col-span-6"
          />

          <TextReveal
            text={about.bio}
            delayMs={180}
            className="type-body min-w-0 w-[80%] self-end text-pretty min-[764px]:w-auto min-[764px]:self-auto min-[764px]:col-span-4 min-[764px]:col-start-2"
          />
        </div>
      </PageGrid>
    </EntranceReady>
  );
}
