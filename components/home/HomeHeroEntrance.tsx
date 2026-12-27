"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  prefersReducedMotion,
  waitForHeroEntrance,
} from "@/lib/hero-entrance";

const HomeHeroEntranceContext = createContext<boolean>(false);

export function useHomeHeroEntranceReady() {
  return useContext(HomeHeroEntranceContext);
}

export function HomeHeroEntrance({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setReady(true);
      return;
    }

    const anchor = document.querySelector<HTMLElement>("[data-home-hero-anchor]");
    if (!anchor) return;

    const abort = new AbortController();
    void waitForHeroEntrance(anchor, abort.signal).then(() => {
      if (!abort.signal.aborted) setReady(true);
    });

    return () => abort.abort();
  }, []);

  return (
    <HomeHeroEntranceContext.Provider value={ready}>
      {children}
    </HomeHeroEntranceContext.Provider>
  );
}
