"use client";

import { useNavbarScrollVisibility } from "@/hooks/useNavbarScrollVisibility";
import { ArrowDiagonalIcon } from "@/components/icons/ArrowDiagonalIcon";
import { MenuToggleIcon } from "@/components/icons/MenuToggleIcon";
import { TransitionLink } from "@/components/TransitionLink";
import { getLenisInstance } from "@/lib/lenis-instance";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const nav = [
  { label: "Work", href: "/" },
  { label: "About me", href: "/about" },
] as const;

const talk = {
  label: "Let's talk",
  href: "mailto:davidarrebacorral@gmail.com",
} as const;

const LOGO_TEXT = "David A.";

const NAV_LINK_MOTION =
  "transition-transform duration-200 [transition-timing-function:cubic-bezier(0.2,0,0,1)]";

/** Stagger per character, left → right on hover/focus. */
const LOGO_CHAR_STAGGER_MS = 48;

type LogoCharSlideProps = {
  char: string;
  delayMs: number;
};

function LogoCharSlide({ char, delayMs }: LogoCharSlideProps) {
  const glyph = char === " " ? "\u00A0" : char;

  return (
    <span className="inline-block h-[20px] overflow-x-visible overflow-y-clip align-top">
      <span
        className={`flex flex-col gap-[10px] ${NAV_LINK_MOTION} group-hover:-translate-y-[30px] group-focus-visible:-translate-y-[30px]`}
        style={{ transitionDelay: `${delayMs}ms` }}
      >
        <span className="text-[var(--color-heading)]">{glyph}</span>
        <span className="text-[var(--color-heading)]" aria-hidden="true">
          {glyph}
        </span>
      </span>
    </span>
  );
}

function LoaderOrb() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPlayback = () => {
      if (motionQuery.matches) {
        video.pause();
        video.currentTime = 0;
        return;
      }
      void video.play().catch(() => {
        /* Autoplay can fail; the poster frame stays visible. */
      });
    };

    syncPlayback();
    motionQuery.addEventListener("change", syncPlayback);
    return () => motionQuery.removeEventListener("change", syncPlayback);
  }, []);

  return (
    <span className="site-header__orb" aria-hidden="true">
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        poster="/loader/loader-orb-poster.png"
        preload="auto"
      >
        <source src="/loader/loader-orb-120.webm" type="video/webm" />
        <source src="/loader/loader-orb-120.mp4" type="video/mp4" />
      </video>
    </span>
  );
}

function NavLogoLink() {
  const chars = [...LOGO_TEXT];

  return (
    <TransitionLink
      href="/"
      className="site-header__brand site-header__logo site-hit-link group relative inline-flex items-center"
      aria-label="David A."
    >
      <LoaderOrb />
      <span className="site-header__wordmark">
        {chars.map((char, index) => (
          <LogoCharSlide
            key={`${char}-${index}`}
            char={char}
            delayMs={index * LOGO_CHAR_STAGGER_MS}
          />
        ))}
      </span>
    </TransitionLink>
  );
}

type NavItemProps = {
  href: string;
  label: string;
  active?: boolean;
  className?: string;
  showArrow?: boolean;
};

function NavLinkLabel({
  label,
  showArrow,
  colorClassName,
  underlineClassName,
  duplicate = false,
}: {
  label: string;
  showArrow: boolean;
  colorClassName: string;
  underlineClassName: string;
  duplicate?: boolean;
}) {
  if (!showArrow) {
    return (
      <span
        className={`block h-[20px] leading-[20px] ${colorClassName} ${underlineClassName}`}
        aria-hidden={duplicate || undefined}
      >
        {label}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex h-[24px] items-center gap-1 ${colorClassName}`}
      aria-hidden={duplicate || undefined}
    >
      <span className={underlineClassName}>{label}</span>
      <ArrowDiagonalIcon className="shrink-0" />
    </span>
  );
}

function NavAnimatedLink({
  href,
  label,
  active = false,
  className = "",
  showArrow = false,
}: NavItemProps) {
  const restUnderline = active
    ? "underline decoration-1 underline-offset-4"
    : "group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4 group-focus-visible:underline group-focus-visible:decoration-1 group-focus-visible:underline-offset-4";

  return (
    <TransitionLink
      href={href}
      className={`type-body site-header__nav-link site-hit-link group relative inline-flex h-[24px] items-center ${className}`}
    >
      <span className="relative block h-[24px] overflow-hidden">
      <span
        className={`flex flex-col gap-[10px] ${NAV_LINK_MOTION} ${
          active
            ? showArrow
              ? "-translate-y-[34px]"
              : "-translate-y-[30px]"
            : showArrow
              ? "group-hover:-translate-y-[34px] group-focus-visible:-translate-y-[34px]"
              : "group-hover:-translate-y-[30px] group-focus-visible:-translate-y-[30px]"
        }`}
      >
        <NavLinkLabel
          label={label}
          showArrow={showArrow}
          colorClassName="text-[var(--color-body)]"
          underlineClassName={restUnderline}
        />
        <NavLinkLabel
          label={label}
          showArrow={showArrow}
          colorClassName="text-[var(--color-heading)]"
          underlineClassName="underline decoration-1 underline-offset-4"
          duplicate
        />
      </span>
      </span>
    </TransitionLink>
  );
}

function isFocusableVisible(element: HTMLElement) {
  if (element.getClientRects().length === 0) return false;
  const style = getComputedStyle(element);
  return style.visibility !== "hidden" && style.display !== "none";
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  /** Mobile drawer open: keep navbar + menu fixed while scrolling */
  const scrollVisible = useNavbarScrollVisibility({ enabled: !open });

  useEffect(() => {
    if (!open) return;

    const header = headerRef.current;
    const inerted: HTMLElement[] = [];

    document.body.childNodes.forEach((node) => {
      if (!(node instanceof HTMLElement)) return;
      if (node === header || header?.contains(node)) return;
      if (node.hasAttribute("inert")) return;
      node.setAttribute("inert", "");
      inerted.push(node);
    });

    const scrollY = window.scrollY;
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousBodyPosition = document.body.style.position;
    const previousBodyTop = document.body.style.top;
    const previousBodyLeft = document.body.style.left;
    const previousBodyRight = document.body.style.right;
    const previousBodyWidth = document.body.style.width;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = "0";
    document.body.style.right = "0";
    document.body.style.width = "100%";

    let stoppedLenis = getLenisInstance();
    stoppedLenis?.stop();
    const lenisPoll = window.setInterval(() => {
      if (stoppedLenis) return;
      const next = getLenisInstance();
      if (!next) return;
      next.stop();
      stoppedLenis = next;
    }, 50);

    const desktopQuery = window.matchMedia("(min-width: 764px)");
    const closeOnDesktop = () => {
      if (desktopQuery.matches) setOpen(false);
    };
    desktopQuery.addEventListener("change", closeOnDesktop);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (event.key !== "Tab" || !header) return;

      const focusable = Array.from(
        header.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter(isFocusableVisible);

      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || !header.contains(active)) {
          event.preventDefault();
          last.focus();
        }
        return;
      }

      if (active === last || !header.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      desktopQuery.removeEventListener("change", closeOnDesktop);
      window.clearInterval(lenisPoll);
      inerted.forEach((node) => node.removeAttribute("inert"));
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.style.position = previousBodyPosition;
      document.body.style.top = previousBodyTop;
      document.body.style.left = previousBodyLeft;
      document.body.style.right = previousBodyRight;
      document.body.style.width = previousBodyWidth;
      window.scrollTo(0, scrollY);
      stoppedLenis?.start();
    };
  }, [open]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href;

  return (
    <header
      ref={headerRef}
      className="site-header site-header__surface border-b border-[var(--color-border)]"
      data-scroll-state={scrollVisible ? "visible" : "hidden"}
    >
      <div className="site-header__bar page-shell flex shrink-0 items-center justify-between">
        <NavLogoLink />

        <nav
          className="site-header__links hidden min-[764px]:flex items-center gap-4 text-[var(--color-body)]"
          aria-label="Main"
        >
          {nav.map((item) => (
            <NavAnimatedLink
              key={item.label}
              href={item.href}
              label={item.label}
              active={isActive(item.href)}
            />
          ))}
        </nav>

        <NavAnimatedLink
          href={talk.href}
          label={talk.label}
          className="max-[763px]:hidden"
          showArrow
        />

        <button
          ref={menuButtonRef}
          type="button"
          className="flex h-10 w-10 shrink-0 items-center justify-center text-[var(--color-heading)] transition-transform duration-150 ease-out active:scale-[0.96] [-webkit-tap-highlight-color:transparent] min-[764px]:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <MenuToggleIcon open={open} />
        </button>
      </div>

      {open ? (
        <div
          id="mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="site-header__menu border-t border-[var(--color-border)] min-[764px]:hidden"
        >
          <div className="page-shell py-4">
            <div className="type-body site-header__nav-link flex flex-col gap-4 text-[var(--color-body)]">
              {nav.map((item) => (
                <TransitionLink
                  key={item.label}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={[
                    "site-hit-link relative inline-flex min-h-[24px] items-center",
                    isActive(item.href)
                      ? "text-[var(--color-heading)] underline decoration-1 underline-offset-4"
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  {item.label}
                </TransitionLink>
              ))}
              <a
                href={talk.href}
                onClick={() => setOpen(false)}
                className="site-hit-link relative inline-flex min-h-[24px] items-center gap-1"
              >
                {talk.label}
                <ArrowDiagonalIcon className="shrink-0" />
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
