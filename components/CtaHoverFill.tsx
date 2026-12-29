"use client";

import {
  useEffect,
  useRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
  type RefObject,
} from "react";
import "./cta-hover-fill.css";
import "./cta-iridescent-ring.css";

const FILL_ACTIVE_CLASS = "is-cta-fill-active";
const FILL_SETTLED_CLASS = "is-cta-fill-settled";
const RING_EXIT_CLASS = "is-cta-ring-exit";
const FILL_SETTLE_MS = 720;
const RING_EXIT_MS = 580;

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

function useCtaDirectionalFill(
  ref: RefObject<HTMLElement | null>,
  enabled = true,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (!enabled) {
      el.classList.remove(FILL_ACTIVE_CLASS, FILL_SETTLED_CLASS, RING_EXIT_CLASS);
      el.removeAttribute("data-cta-fill");
      return;
    }

    const hoverMq = window.matchMedia("(hover: hover)");
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let settleTimer = 0;
    let ringExitTimer = 0;

    const clearSettle = () => {
      window.clearTimeout(settleTimer);
      el.classList.remove(FILL_SETTLED_CLASS);
    };

    const clearRingExit = () => {
      window.clearTimeout(ringExitTimer);
      el.classList.remove(RING_EXIT_CLASS);
    };

    const onEnter = (event: PointerEvent) => {
      if (!canUseDirectionalFill() || event.pointerType !== "mouse") return;
      clearSettle();
      clearRingExit();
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
      clearRingExit();
      setFillOrigin(el, event.clientX, event.clientY);
      el.classList.remove(FILL_ACTIVE_CLASS);
      el.classList.add(RING_EXIT_CLASS);
      ringExitTimer = window.setTimeout(() => {
        el.classList.remove(RING_EXIT_CLASS);
      }, RING_EXIT_MS);
    };

    const syncListeners = () => {
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      clearSettle();
      clearRingExit();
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
      clearRingExit();
      el.classList.remove(FILL_ACTIVE_CLASS);
    };
  }, [ref, enabled]);
}

function CtaHoverLayers() {
  return (
    <span className="cta-hover-fill__layers" aria-hidden>
      <span className="cta-hover-fill__blob cta-hover-fill__blob--blue" />
      <span className="cta-hover-fill__blob cta-hover-fill__blob--lavender" />
      <span className="cta-hover-fill__blob cta-hover-fill__blob--rose" />
      <span className="cta-hover-fill__blob cta-hover-fill__blob--peach" />
      <span className="cta-hover-fill__blob cta-hover-fill__blob--solid" />
    </span>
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
  useCtaDirectionalFill(ref);

  return (
    <a
      {...rest}
      ref={ref}
      href={href}
      download={download}
      className={`cta-hover-fill cta-hover-fill--${variant} ${className}`.trim()}
    >
      <CtaHoverLayers />
      <span className="cta-hover-fill__label">{children}</span>
    </a>
  );
}

type CtaHoverButtonProps = {
  variant: "primary" | "secondary";
  className?: string;
  /** Turns the directional wave off for states that should stay a flat fill. */
  fillEnabled?: boolean;
  children: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">;

export function CtaHoverButton({
  variant,
  className = "",
  fillEnabled = true,
  disabled,
  type = "button",
  children,
  ...rest
}: CtaHoverButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  useCtaDirectionalFill(ref, fillEnabled && !disabled);

  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      disabled={disabled}
      className={`cta-hover-fill cta-hover-fill--${variant} ${className}`.trim()}
    >
      <CtaHoverLayers />
      <span className="cta-hover-fill__label">{children}</span>
    </button>
  );
}
