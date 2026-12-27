"use client";

import { useNavbarScrollVisibility } from "@/hooks/useNavbarScrollVisibility";
import { ArrowDiagonalIcon } from "@/components/icons/ArrowDiagonalIcon";
import { MenuToggleIcon } from "@/components/icons/MenuToggleIcon";
import { TransitionLink } from "@/components/TransitionLink";
import { usePathname } from "next/navigation";
import { useState } from "react";

const nav = [
  { label: "Work", href: "/" },
  { label: "About me", href: "/about" },
] as const;

const talk = {
  label: "Let's talk",
  href: "mailto:davidarrebacorral@gmail.com",
} as const;

const LOGO_TEXT = "DAVID.A";

const NAV_LINK_MOTION =
  "transition-transform duration-200 [transition-timing-function:cubic-bezier(0.2,0,0,1)]";

/** Stagger per character, left → right on hover/focus. */
const LOGO_CHAR_STAGGER_MS = 48;

type LogoCharSlideProps = {
  char: string;
  delayMs: number;
};

function LogoCharSlide({ char, delayMs }: LogoCharSlideProps) {
  return (
    <span className="inline-block h-[24px] overflow-hidden align-top">
      <span
        className={`flex flex-col gap-[10px] ${NAV_LINK_MOTION} group-hover:-translate-y-[34px] group-focus-visible:-translate-y-[34px]`}
        style={{ transitionDelay: `${delayMs}ms` }}
      >
        <span className="text-[var(--color-primitives-black)]">{char}</span>
        <span className="text-[var(--color-primitives-black)]">{char}</span>
      </span>
    </span>
  );
}

function NavLogoLink() {
  const chars = [...LOGO_TEXT];

  return (
    <TransitionLink
      href="/"
      className="type-label-caps site-header__logo group inline-flex items-center outline-offset-4"
      aria-label={LOGO_TEXT}
    >
      {chars.map((char, index) => (
        <LogoCharSlide
          key={`${char}-${index}`}
          char={char}
          delayMs={index * LOGO_CHAR_STAGGER_MS}
        />
      ))}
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
}: {
  label: string;
  showArrow: boolean;
  colorClassName: string;
  underlineClassName: string;
}) {
  if (!showArrow) {
    return (
      <span className={`${colorClassName} ${underlineClassName}`}>{label}</span>
    );
  }

  return (
    <span
      className={`inline-flex h-[24px] items-center gap-1 ${colorClassName}`}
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
      className={`type-body site-header__nav-link group relative h-[24px] overflow-hidden outline-offset-4 ${className}`}
    >
      <span
        className={`flex flex-col gap-[10px] ${NAV_LINK_MOTION} ${
          active
            ? "-translate-y-[34px]"
            : "group-hover:-translate-y-[34px] group-focus-visible:-translate-y-[34px]"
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
        />
      </span>
    </TransitionLink>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  /** Mobile drawer open: keep navbar + menu fixed while scrolling */
  const scrollVisible = useNavbarScrollVisibility({ enabled: !open });

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href;

  return (
    <header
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
          type="button"
          className="flex h-10 w-10 shrink-0 items-center justify-center text-[var(--color-primitives-black)] outline-offset-4 transition-transform duration-150 ease-out active:scale-[0.96] min-[764px]:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-primitives-grey-70)]"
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
          className="site-header__menu border-t border-[var(--color-border)] min-[764px]:hidden"
        >
          <div className="page-shell py-4">
            <div className="type-body site-header__nav-link flex flex-col gap-4 text-[var(--color-body)]">
              {nav.map((item) => (
                <TransitionLink
                  key={item.label}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={
                    isActive(item.href)
                      ? "text-[var(--color-heading)] underline decoration-1 underline-offset-4"
                      : ""
                  }
                >
                  {item.label}
                </TransitionLink>
              ))}
              <a
                href={talk.href}
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1"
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
