"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useEntranceReady } from "@/components/EntranceReady";
import { prefersReducedMotion } from "@/lib/hero-entrance";
import "./about-portrait-reveal.css";

const PORTRAIT_DURATION_MS = 1000;

export function AboutPortraitReveal({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const entranceReady = useEntranceReady();
  const [phase, setPhase] = useState<"ssr" | "pending" | "in" | "settled">(
    "ssr",
  );

  useEffect(() => {
    if (prefersReducedMotion()) {
      setPhase("settled");
      return;
    }
    setPhase("pending");
  }, []);

  useEffect(() => {
    if (entranceReady !== true || phase !== "pending" || prefersReducedMotion())
      return;
    setPhase("in");
  }, [entranceReady, phase]);

  useEffect(() => {
    if (phase !== "in") return;
    const timeoutId = window.setTimeout(
      () => setPhase("settled"),
      PORTRAIT_DURATION_MS + 40,
    );
    return () => window.clearTimeout(timeoutId);
  }, [phase]);

  return (
    <div
      className={["about-portrait-reveal", className].filter(Boolean).join(" ")}
      data-rise={phase === "ssr" ? undefined : phase}
    >
      {children}
    </div>
  );
}
