"use client";

import {
  type AnchorHTMLAttributes,
  type ReactNode,
  useEffect,
  useRef,
} from "react";
import "./cta-iridescent-button.css";

type CtaIridescentButtonProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant: "primary" | "secondary";
  children: ReactNode;
};

function canUseDirectionalHover() {
  return (
    window.matchMedia("(hover: hover)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function setFillOrigin(
  el: HTMLElement,
  clientX: number,
  clientY: number,
) {
  const rect = el.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  el.style.setProperty(
    "--fx",
    `${((clientX - rect.left) / rect.width) * 100}%`,
  );
  el.style.setProperty(
    "--fy",
    `${((clientY - rect.top) / rect.height) * 100}%`,
  );
}

export function CtaIridescentButton({
  variant,
  className = "",
  children,
  ...props
}: CtaIridescentButtonProps) {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const onPointerEnter = (event: PointerEvent) => {
      if (!canUseDirectionalHover() || event.pointerType !== "mouse") return;
      setFillOrigin(el, event.clientX, event.clientY);
      el.classList.add("is-hovered");
    };

    const onPointerLeave = (event: PointerEvent) => {
      if (!el.classList.contains("is-hovered") && event.pointerType !== "mouse") {
        return;
      }
      setFillOrigin(el, event.clientX, event.clientY);
      el.classList.remove("is-hovered");
    };

    el.addEventListener("pointerenter", onPointerEnter);
    el.addEventListener("pointerleave", onPointerLeave);

    return () => {
      el.removeEventListener("pointerenter", onPointerEnter);
      el.removeEventListener("pointerleave", onPointerLeave);
      el.classList.remove("is-hovered");
    };
  }, []);

  return (
    <a
      ref={ref}
      className={`cta-iridescent-button cta-iridescent-button--${variant} ${className}`.trim()}
      {...props}
    >
      <span className="cta-iridescent-button__fills" aria-hidden>
        <span className="cta-iridescent-button__wave cta-iridescent-button__wave--cyan" />
        <span className="cta-iridescent-button__wave cta-iridescent-button__wave--periwinkle" />
        <span className="cta-iridescent-button__wave cta-iridescent-button__wave--orchid" />
        <span className="cta-iridescent-button__wave cta-iridescent-button__wave--peach" />
        <span className="cta-iridescent-button__solid" />
      </span>
      <span className="cta-iridescent-button__label">{children}</span>
    </a>
  );
}
