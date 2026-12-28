"use client";

import { useEffect, useRef, useState } from "react";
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

const MARQUEE_LOOP_SECONDS = 42;
const HOVER_SPEED_RATIO = 0.32;
const SPEED_SMOOTHING = 4.2;
const DRAG_LOCK_PX = 6;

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

function wrapOffset(offset: number, loopWidth: number) {
  if (loopWidth <= 0) return offset;
  let next = offset % loopWidth;
  if (next > 0) next -= loopWidth;
  return next;
}

export function BrandMarquee() {
  const entranceReady = useHomeHeroEntranceReady();
  const [phase, setPhase] = useState<"ssr" | "pending" | "in" | "settled">(
    "ssr",
  );
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track) return;

    let loopWidth = 0;
    let offset = 0;
    let speed = 0;
    let targetSpeed = 0;
    let lastTime = 0;
    let rafId = 0;
    let hovering = false;
    let dragging = false;
    let pendingPointer: number | null = null;
    let pointerStartX = 0;
    let pointerStartY = 0;
    let dragOriginOffset = 0;
    let axis: "x" | "y" | null = null;

    const measure = () => {
      loopWidth = track.scrollWidth / 2;
      const baseSpeed = loopWidth / MARQUEE_LOOP_SECONDS;
      if (speed === 0 && targetSpeed === 0) {
        speed = baseSpeed;
        targetSpeed = hovering ? baseSpeed * HOVER_SPEED_RATIO : baseSpeed;
      } else {
        targetSpeed = hovering
          ? baseSpeed * HOVER_SPEED_RATIO
          : baseSpeed;
      }
    };

    const applyTransform = () => {
      track.style.transform = `translate3d(${offset}px, 0, 0)`;
    };

    const tick = (time: number) => {
      if (lastTime === 0) lastTime = time;
      const dt = Math.min((time - lastTime) / 1000, 0.064);
      lastTime = time;

      if (!dragging) {
        const blend = 1 - Math.exp(-SPEED_SMOOTHING * dt);
        speed += (targetSpeed - speed) * blend;
        offset = wrapOffset(offset - speed * dt, loopWidth);
        applyTransform();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const setHovering = (next: boolean) => {
      hovering = next;
      const baseSpeed = loopWidth / MARQUEE_LOOP_SECONDS;
      targetSpeed = hovering ? baseSpeed * HOVER_SPEED_RATIO : baseSpeed;
    };

    const onPointerEnter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      setHovering(true);
    };

    const onPointerLeave = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      if (dragging) return;
      setHovering(false);
    };

    const endDrag = (event: PointerEvent) => {
      if (pendingPointer !== event.pointerId) return;
      pendingPointer = null;
      axis = null;
      if (dragging) {
        dragging = false;
        root.removeAttribute("data-dragging");
        try {
          root.releasePointerCapture(event.pointerId);
        } catch {
          /* already released */
        }
      }
      if (event.pointerType === "mouse") {
        const stillHovering = root.matches(":hover");
        setHovering(stillHovering);
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      pendingPointer = event.pointerId;
      pointerStartX = event.clientX;
      pointerStartY = event.clientY;
      dragOriginOffset = offset;
      axis = null;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (pendingPointer !== event.pointerId) return;

      const dx = event.clientX - pointerStartX;
      const dy = event.clientY - pointerStartY;

      if (!dragging) {
        if (Math.abs(dx) < DRAG_LOCK_PX && Math.abs(dy) < DRAG_LOCK_PX) return;
        if (Math.abs(dy) > Math.abs(dx)) {
          axis = "y";
          pendingPointer = null;
          return;
        }
        axis = "x";
        dragging = true;
        root.setAttribute("data-dragging", "true");
        root.setPointerCapture(event.pointerId);
      }

      if (axis !== "x") return;
      event.preventDefault();
      offset = wrapOffset(dragOriginOffset + dx, loopWidth);
      applyTransform();
    };

    measure();
    applyTransform();
    track.style.animation = "none";
    rafId = window.requestAnimationFrame(tick);

    const resizeObserver = new ResizeObserver(() => {
      measure();
      offset = wrapOffset(offset, loopWidth);
      applyTransform();
    });
    resizeObserver.observe(track);

    root.addEventListener("pointerenter", onPointerEnter);
    root.addEventListener("pointerleave", onPointerLeave);
    root.addEventListener("pointerdown", onPointerDown);
    root.addEventListener("pointermove", onPointerMove, { passive: false });
    root.addEventListener("pointerup", endDrag);
    root.addEventListener("pointercancel", endDrag);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      root.removeEventListener("pointerenter", onPointerEnter);
      root.removeEventListener("pointerleave", onPointerLeave);
      root.removeEventListener("pointerdown", onPointerDown);
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerup", endDrag);
      root.removeEventListener("pointercancel", endDrag);
      track.style.animation = "";
      track.style.transform = "";
    };
  }, []);

  return (
    <div
      ref={rootRef}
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
      <div ref={trackRef} className="home-brand-marquee__track">
        <BrandGroup />
        <BrandGroup decorative />
      </div>
    </div>
  );
}
