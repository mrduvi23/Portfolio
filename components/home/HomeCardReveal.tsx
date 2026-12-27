"use client";

import type { ReactNode } from "react";
import { useHomeRise } from "@/hooks/useHomeRise";
import "./home-entrance.css";

type HomeCardRevealProps = {
  delayMs: number;
  className?: string;
  children: ReactNode;
};

export function HomeCardReveal({
  delayMs,
  className,
  children,
}: HomeCardRevealProps) {
  const { ref, rise, style } = useHomeRise<HTMLDivElement>({
    delayMs,
    mode: "viewport",
  });
  const mergedClassName = ["home-rise", "home-card-reveal", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={ref}
      className={mergedClassName}
      data-rise={rise}
      style={style}
    >
      {children}
    </div>
  );
}
