"use client";

import {
  CTA_BLOB_BLUE,
  CTA_BLOB_LAVENDER,
  CTA_BLOB_PEACH,
  CTA_BLOB_ROSE,
  CTA_BLOB_SOLID,
  CTA_BLOB_VIEWBOX,
} from "@/lib/ctaWavyBlobs";
import {
  useEffect,
  useRef,
  type AnchorHTMLAttributes,
  type ReactNode,
} from "react";
import "./cta-hover-fill.css";

const FILL_ACTIVE_CLASS = "is-cta-fill-active";

function canUseDirectionalFill() {
  return (
    window.matchMedia("(hover: hover)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function setFillOrigin(el: HTMLElement, clientX: number, clientY: number) {
  const rect = el.getBoundingClientRect();
  const width = rect.width || 1;
  const height = rect.height || 1;
  const x = ((clientX - rect.left) / width) * 100;
  const y = ((clientY - rect.top) / height) * 100;
  el.style.setProperty("--fx", `${x}%`);
  el.style.setProperty("--fy", `${y}%`);
}

function BlobLayer({
  className,
  d,
}: {
  className: string;
  d: string;
}) {
  return (
    <svg
      className={`cta-hover-fill__blob ${className}`}
      viewBox={CTA_BLOB_VIEWBOX}
      aria-hidden
      focusable="false"
    >
      <path d={d} />
    </svg>
  );
}

type CtaHoverAnchorProps = {
  href: string;
  variant: "primary" | "secondary";
  className?: string;
  download?: string;
  children: ReactNode;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className" | "download" | "children">;

export function CtaHoverAnchor({
  href,
  variant,
  className = "",
  download,
  children,
  ...rest
}: CtaHoverAnchorProps) {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const hoverMq = window.matchMedia("(hover: hover)");
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const onEnter = (event: PointerEvent) => {
      if (!canUseDirectionalFill() || event.pointerType !== "mouse") return;
      setFillOrigin(el, event.clientX, event.clientY);
      el.classList.add(FILL_ACTIVE_CLASS);
    };

    const onLeave = (event: PointerEvent) => {
      if (!canUseDirectionalFill() || event.pointerType !== "mouse") return;
      setFillOrigin(el, event.clientX, event.clientY);
      el.classList.remove(FILL_ACTIVE_CLASS);
    };

    const syncListeners = () => {
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      el.classList.remove(FILL_ACTIVE_CLASS);

      if (!canUseDirectionalFill()) {
        el.removeAttribute("data-cta-fill");
        return;
      }

      el.setAttribute("data-cta-fill", "ready");
      el.addEventListener("pointerenter", onEnter);
      el.addEventListener("pointerleave", onLeave);
    };

    syncListeners();
    hoverMq.addEventListener("change", syncListeners);
    reduceMq.addEventListener("change", syncListeners);

    return () => {
      hoverMq.removeEventListener("change", syncListeners);
      reduceMq.removeEventListener("change", syncListeners);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      el.classList.remove(FILL_ACTIVE_CLASS);
    };
  }, []);

  return (
    <a
      {...rest}
      ref={ref}
      href={href}
      download={download}
      className={`cta-hover-fill cta-hover-fill--${variant} ${className}`.trim()}
    >
      <span className="cta-hover-fill__layers" aria-hidden>
        <BlobLayer className="cta-hover-fill__blob--blue" d={CTA_BLOB_BLUE} />
        <BlobLayer
          className="cta-hover-fill__blob--lavender"
          d={CTA_BLOB_LAVENDER}
        />
        <BlobLayer className="cta-hover-fill__blob--rose" d={CTA_BLOB_ROSE} />
        <BlobLayer className="cta-hover-fill__blob--peach" d={CTA_BLOB_PEACH} />
        <BlobLayer className="cta-hover-fill__blob--solid" d={CTA_BLOB_SOLID} />
      </span>
      <span className="cta-hover-fill__label">{children}</span>
    </a>
  );
}
