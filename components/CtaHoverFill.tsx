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
  useId,
  useRef,
  type AnchorHTMLAttributes,
  type ReactNode,
} from "react";
import "./cta-hover-fill.css";

const FILL_ACTIVE_CLASS = "is-cta-fill-active";
const FILL_SETTLED_CLASS = "is-cta-fill-settled";
const FILL_SETTLE_MS = 720;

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
  feather = false,
}: {
  className: string;
  d: string;
  feather?: boolean | "rim";
}) {
  const gradientId = useId().replace(/:/g, "");
  const rim = feather === "rim";

  return (
    <svg
      className={`cta-hover-fill__blob ${className}`}
      viewBox={CTA_BLOB_VIEWBOX}
      aria-hidden
      focusable="false"
    >
      {feather ? (
        <defs>
          <radialGradient id={gradientId} cx="50%" cy="50%" r={rim ? "62%" : "54%"}>
            {rim ? (
              <>
                <stop offset="68%" stopColor="currentColor" stopOpacity="1" />
                <stop offset="86%" stopColor="currentColor" stopOpacity="0.42" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
              </>
            ) : (
              <>
                <stop offset="42%" stopColor="currentColor" stopOpacity="1" />
                <stop offset="72%" stopColor="currentColor" stopOpacity="0.55" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
              </>
            )}
          </radialGradient>
        </defs>
      ) : null}
      <path d={d} fill={feather ? `url(#${gradientId})` : "currentColor"} />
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
    let settleTimer = 0;

    const clearSettle = () => {
      window.clearTimeout(settleTimer);
      el.classList.remove(FILL_SETTLED_CLASS);
    };

    const onEnter = (event: PointerEvent) => {
      if (!canUseDirectionalFill() || event.pointerType !== "mouse") return;
      clearSettle();
      setFillOrigin(el, event.clientX, event.clientY);
      el.classList.add(FILL_ACTIVE_CLASS);
      settleTimer = window.setTimeout(() => {
        if (el.classList.contains(FILL_ACTIVE_CLASS)) {
          el.classList.add(FILL_SETTLED_CLASS);
        }
      }, FILL_SETTLE_MS);
    };

    const onLeave = (event: PointerEvent) => {
      if (!canUseDirectionalFill() || event.pointerType !== "mouse") return;
      clearSettle();
      setFillOrigin(el, event.clientX, event.clientY);
      el.classList.remove(FILL_ACTIVE_CLASS);
    };

    const syncListeners = () => {
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      clearSettle();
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
      clearSettle();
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
        <BlobLayer
          className="cta-hover-fill__blob--blue"
          d={CTA_BLOB_BLUE}
          feather
        />
        <BlobLayer
          className="cta-hover-fill__blob--lavender"
          d={CTA_BLOB_LAVENDER}
          feather
        />
        <BlobLayer
          className="cta-hover-fill__blob--rose"
          d={CTA_BLOB_ROSE}
          feather
        />
        <BlobLayer
          className="cta-hover-fill__blob--peach"
          d={CTA_BLOB_PEACH}
          feather
        />
        <BlobLayer
          className="cta-hover-fill__blob--solid"
          d={CTA_BLOB_SOLID}
          feather="rim"
        />
      </span>
      <span className="cta-hover-fill__label">{children}</span>
    </a>
  );
}
