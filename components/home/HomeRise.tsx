"use client";

import type { ReactNode, RefObject } from "react";
import { useHomeRise } from "@/hooks/useHomeRise";
import "./home-entrance.css";

type HomeRiseProps = {
  as?: "div" | "p";
  delayMs: number;
  mode?: "hero" | "viewport";
  className?: string;
  children: ReactNode;
};

export function HomeRise({
  as: Tag = "div",
  delayMs,
  mode = "hero",
  className,
  children,
}: HomeRiseProps) {
  const { ref, rise, style } = useHomeRise<HTMLDivElement | HTMLParagraphElement>(
    { delayMs, mode },
  );
  const mergedClassName = ["home-rise", className].filter(Boolean).join(" ");

  if (Tag === "p") {
    return (
      <p
        ref={ref as RefObject<HTMLParagraphElement | null>}
        className={mergedClassName}
        data-rise={rise}
        style={style}
      >
        {children}
      </p>
    );
  }

  return (
    <div
      ref={ref as RefObject<HTMLDivElement | null>}
      className={mergedClassName}
      data-rise={rise}
      style={style}
    >
      {children}
    </div>
  );
}
