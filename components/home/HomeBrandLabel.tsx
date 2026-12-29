"use client";

import { useHeroSupportFade } from "@/components/home/HomeHeroSupport";

export function HomeBrandLabel() {
  const fade = useHeroSupportFade();

  return (
    <p
      className="hero-support type-label shrink-0 text-[var(--color-body)]"
      data-fade={fade === "ssr" ? undefined : fade}
    >
      Top brands{" "}
      <br className="hidden min-[764px]:inline" />
      I’ve designed for
    </p>
  );
}
