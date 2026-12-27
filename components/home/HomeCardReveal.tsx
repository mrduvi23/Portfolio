"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  prefersReducedMotion,
  waitForSessionLoaderIdle,
  waitForViewport,
} from "@/lib/hero-entrance";
import "./home-card-reveal.css";

const CARD_STAGGER_MS = 120;
const CARD_DURATION_MS = 1000;
const CARD_VIEWPORT_THRESHOLD = 0.2;

export function HomeCardReveal({
  index,
  className,
  children,
}: {
  index: number;
  className?: string;
  children: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"ssr" | "pending" | "in" | "settled">(
    "ssr",
  );
  const delayMs = (index % 2) * CARD_STAGGER_MS;

  useEffect(() => {
    if (prefersReducedMotion()) {
      setPhase("settled");
      return;
    }
    setPhase("pending");
  }, []);

  useEffect(() => {
    if (phase !== "pending" || prefersReducedMotion()) return;
    const root = rootRef.current;
    if (!root) return;

    const abort = new AbortController();
    void (async () => {
      await waitForSessionLoaderIdle(abort.signal);
      if (abort.signal.aborted) return;
      await waitForViewport(root, abort.signal, CARD_VIEWPORT_THRESHOLD);
      if (abort.signal.aborted || prefersReducedMotion()) return;
      setPhase("in");
    })();

    return () => abort.abort();
  }, [phase]);

  useEffect(() => {
    if (phase !== "in") return;
    const timeoutId = window.setTimeout(
      () => setPhase("settled"),
      delayMs + CARD_DURATION_MS + 40,
    );
    return () => window.clearTimeout(timeoutId);
  }, [delayMs, phase]);

  return (
    <div
      ref={rootRef}
      className={["home-card-reveal", className].filter(Boolean).join(" ")}
      data-rise={phase === "ssr" ? undefined : phase}
      style={{ ["--hero-rise-delay" as string]: `${delayMs}ms` }}
    >
      {children}
    </div>
  );
}
