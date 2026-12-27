"use client";

import { useEffect, useState } from "react";
import {
  AccionaLogo,
  AenaLogo,
  CbreLogo,
  GrupoHlaLogo,
  InditexLogo,
} from "@/components/home/BrandLogoMarks";
import { useHomeHeroEntranceReady } from "@/components/home/HomeHeroEntrance";
import { prefersReducedMotion } from "@/lib/hero-entrance";
import "./home-hero.css";

const BRANDS = [
  { name: "Inditex", Logo: InditexLogo, width: 73.846, height: 15 },
  { name: "CBRE", Logo: CbreLogo, width: 63.135, height: 15 },
  { name: "Acciona", Logo: AccionaLogo, width: 62.502, height: 27 },
  { name: "Aena", Logo: AenaLogo, width: 65.492, height: 28 },
  { name: "Grupo HLA", Logo: GrupoHlaLogo, width: 52.31, height: 24 },
] as const;

/** Repeat the five-logo set so each half of the track is wider than the small-card marquee. */
const BRAND_SEQUENCE = [...BRANDS, ...BRANDS, ...BRANDS] as const;

function BrandLogo({
  name,
  Logo,
  width,
  height,
  decorative = false,
}: {
  name: string;
  Logo: (typeof BRANDS)[number]["Logo"];
  width: number;
  height: number;
  decorative?: boolean;
}) {
  return (
    <span
      className="home-brand-marquee__logo"
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : name}
      aria-hidden={decorative ? true : undefined}
    >
      <Logo width={width} height={height} />
    </span>
  );
}

function BrandGroup({ decorative = false }: { decorative?: boolean }) {
  return (
    <div
      className="home-brand-marquee__group"
      aria-hidden={decorative || undefined}
    >
      {BRAND_SEQUENCE.map((brand, index) => (
        <BrandLogo
          key={`${brand.name}-${index}`}
          {...brand}
          decorative={decorative || index >= BRANDS.length}
        />
      ))}
    </div>
  );
}

export function BrandMarquee() {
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
    const timeoutId = window.setTimeout(() => setPhase("settled"), 480 + 800 + 40);
    return () => window.clearTimeout(timeoutId);
  }, [phase]);

  return (
    <div
      className="home-brand-marquee hero-rise text-[var(--color-primitives-grey-80)]"
      data-rise={phase === "ssr" ? undefined : phase}
      style={{ ["--hero-rise-delay" as string]: "480ms" }}
      aria-label="Top brands I’ve designed for: Inditex, CBRE, Acciona, Aena, Grupo HLA"
    >
      <div className="home-brand-marquee__blur home-brand-marquee__blur--soft home-brand-marquee__blur--left" />
      <div className="home-brand-marquee__blur home-brand-marquee__blur--strong home-brand-marquee__blur--left" />
      <div className="home-brand-marquee__blur home-brand-marquee__blur--soft home-brand-marquee__blur--right" />
      <div className="home-brand-marquee__blur home-brand-marquee__blur--strong home-brand-marquee__blur--right" />
      <div className="home-brand-marquee__fade home-brand-marquee__fade--left" />
      <div className="home-brand-marquee__fade home-brand-marquee__fade--right" />
      <div className="home-brand-marquee__track">
        <BrandGroup />
        <BrandGroup decorative />
      </div>
    </div>
  );
}
