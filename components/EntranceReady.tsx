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

const EntranceReadyContext = createContext<boolean | null>(null);

export function useEntranceReady() {
  return useContext(EntranceReadyContext);
}

export function EntranceReady({
  anchorRef,
  threshold,
  children,
}: {
  anchorRef: RefObject<HTMLElement | null>;
  threshold?: number;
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
    void waitForHeroEntrance(anchor, abort.signal, threshold).then(() => {
      if (!abort.signal.aborted) setReady(true);
    });

    return () => abort.abort();
  }, [anchorRef, threshold]);

  return (
    <EntranceReadyContext.Provider value={ready}>
      {children}
    </EntranceReadyContext.Provider>
  );
}
