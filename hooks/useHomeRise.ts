"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useHomeHeroEntranceReady } from "@/components/home/HomeHeroEntrance";
import {
  CARD_VIEWPORT_THRESHOLD,
  ENTRANCE_DURATION_MS,
  clearInlineMotion,
  prefersReducedMotion,
  waitForSessionLoaderIdle,
  waitForViewport,
} from "@/lib/hero-entrance";

export type RisePhase = "ssr" | "pending" | "in" | "settled";

type UseHomeRiseOptions = {
  delayMs: number;
  /** Hero items wait for the shared Home hero trigger. Cards observe themselves. */
  mode: "hero" | "viewport";
};

export function useHomeRise<T extends HTMLElement = HTMLElement>({
  delayMs,
  mode,
}: UseHomeRiseOptions) {
  const ref = useRef<T | null>(null);
  const entranceReady = useHomeHeroEntranceReady();
  const [phase, setPhase] = useState<RisePhase>("ssr");

  useEffect(() => {
    if (prefersReducedMotion()) {
      setPhase("settled");
      return;
    }
    setPhase("pending");
  }, []);

  useEffect(() => {
    if (phase !== "pending" || prefersReducedMotion()) return;

    const node = ref.current;
    if (!node) return;

    const abort = new AbortController();

    const start = async () => {
      if (mode === "hero") {
        if (!entranceReady) return;
      } else {
        await waitForSessionLoaderIdle(abort.signal);
        if (abort.signal.aborted) return;
        await waitForViewport(node, abort.signal, CARD_VIEWPORT_THRESHOLD);
        if (abort.signal.aborted) return;
      }

      if (prefersReducedMotion()) {
        setPhase("settled");
        return;
      }

      setPhase("in");
    };

    void start();
    return () => abort.abort();
  }, [entranceReady, mode, phase]);

  useEffect(() => {
    if (phase !== "in") return;
    const node = ref.current;
    const timeoutId = window.setTimeout(() => {
      if (node) clearInlineMotion(node);
      setPhase("settled");
    }, delayMs + ENTRANCE_DURATION_MS + 40);

    return () => window.clearTimeout(timeoutId);
  }, [delayMs, phase]);

  const rise = phase === "ssr" ? undefined : phase;
  const style = {
    ["--home-rise-delay" as string]: `${delayMs}ms`,
  } as CSSProperties;

  return { ref, phase, rise, style };
}
