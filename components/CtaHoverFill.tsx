import {
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import "./cta-hover-fill.css";

type CtaHoverAnchorProps = {
  href: string;
  variant: "primary" | "secondary";
  className?: string;
  download?: string;
  children: ReactNode;
} & Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "href" | "className" | "download" | "children"
>;

export function CtaHoverAnchor({
  href,
  variant,
  className = "",
  download,
  children,
  ...rest
}: CtaHoverAnchorProps) {
  return (
    <a
      {...rest}
      href={href}
      download={download}
      className={`cta-hover-fill cta-hover-fill--${variant} ${className}`.trim()}
    >
      <span className="cta-hover-fill__label">{children}</span>
    </a>
  );
}

type CtaHoverButtonProps = {
  variant: "primary" | "secondary";
  className?: string;
  children: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">;

export function CtaHoverButton({
  variant,
  className = "",
  type = "button",
  children,
  ...rest
}: CtaHoverButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      className={`cta-hover-fill cta-hover-fill--${variant} ${className}`.trim()}
    >
      <span className="cta-hover-fill__label">{children}</span>
    </button>
  );
}
