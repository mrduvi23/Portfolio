"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import {
  prefersReducedMotion,
  waitForHeroEntrance,
} from "@/lib/hero-entrance";

const HomeHeroEntranceContext = createContext<boolean | null>(null);

export function useHomeHeroEntranceReady() {
  return useContext(HomeHeroEntranceContext);
}

export function HomeHeroEntrance({
  anchorRef,
  children,
}: {
  anchorRef: RefObject<HTMLElement | null>;
  children: ReactNode;
}) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setReady(true);
      return;
    }

    const anchor = anchorRef.current;
    if (!anchor) return;

    const abort = new AbortController();
    void waitForHeroEntrance(anchor, abort.signal).then(() => {
      if (!abort.signal.aborted) setReady(true);
    });

    return () => abort.abort();
  }, [anchorRef]);

  return (
    <HomeHeroEntranceContext.Provider value={ready}>
      {children}
    </HomeHeroEntranceContext.Provider>
  );
}
