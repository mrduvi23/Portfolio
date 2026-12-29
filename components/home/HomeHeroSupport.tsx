"use client";

import { createContext, useContext, type ReactNode } from "react";

export type HeroSupportFade = "ssr" | "pending" | "in" | "settled";

const HeroSupportFadeContext = createContext<HeroSupportFade>("ssr");

export function HomeHeroSupportProvider({
  fade,
  children,
}: {
  fade: HeroSupportFade;
  children: ReactNode;
}) {
  return (
    <HeroSupportFadeContext.Provider value={fade}>
      {children}
    </HeroSupportFadeContext.Provider>
  );
}

export function useHeroSupportFade() {
  return useContext(HeroSupportFadeContext);
}
