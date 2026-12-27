"use client";

import { useEffect, useState } from "react";
import { useHomeHeroEntranceReady } from "@/components/home/HomeHeroEntrance";
import { prefersReducedMotion } from "@/lib/hero-entrance";

export function HomeBrandLabel() {
  const entranceReady = useHomeHeroEntranceReady();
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
    const timeoutId = window.setTimeout(() => setPhase("settled"), 400 + 750 + 40);
    return () => window.clearTimeout(timeoutId);
  }, [phase]);

  return (
    <p
      className="type-section-label hero-rise shrink-0 text-[var(--color-body)]"
      data-rise={phase === "ssr" ? undefined : phase}
      style={{ ["--hero-rise-delay" as string]: "400ms" }}
    >
      Top brands{" "}
      <br className="hidden min-[764px]:inline" />
      I’ve designed for
    </p>
  );
}
