"use client";

import {
  useEffect,
  useRef,
  type AnchorHTMLAttributes,
  type ReactNode,
  type Ref,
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

type CtaHoverAnchorProps = {
  href: string;
  variant: "primary" | "secondary";
  className?: string;
  download?: string;
  children: ReactNode;
  ref?: Ref<HTMLAnchorElement>;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className" | "download" | "children">;

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (!ref) return;
  if (typeof ref === "function") {
    ref(value);
    return;
  }
  ref.current = value;
}

export function CtaHoverAnchor({
  href,
  variant,
  className = "",
  download,
  children,
  ref: forwardedRef,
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
      ref={(node) => {
        ref.current = node;
        assignRef(forwardedRef, node);
      }}
      href={href}
      download={download}
      className={`cta-hover-fill cta-hover-fill--${variant} ${className}`.trim()}
    >
      <span className="cta-hover-fill__layers" aria-hidden>
        <span className="cta-hover-fill__blob cta-hover-fill__blob--blue" />
        <span className="cta-hover-fill__blob cta-hover-fill__blob--lavender" />
        <span className="cta-hover-fill__blob cta-hover-fill__blob--rose" />
        <span className="cta-hover-fill__blob cta-hover-fill__blob--peach" />
        <span className="cta-hover-fill__blob cta-hover-fill__blob--solid" />
      </span>
      <span className="cta-hover-fill__label">{children}</span>
    </a>
  );
}
