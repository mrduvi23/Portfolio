import type { CSSProperties, Ref } from "react";
import { CtaHoverAnchor } from "@/components/CtaHoverFill";
import { DownloadIcon } from "@/components/icons/DownloadIcon";
import { about } from "@/lib/about";
import "./download-cv-button.css";

export const CTA_BUTTON_TYPE =
  "inline-flex items-center gap-1 rounded-[2px] py-[4px] pl-[12px] pr-[8px] text-[16px] font-medium leading-[1.5] tracking-[-0.015em] outline-offset-4 transition-colors duration-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-primitives-grey-70)]";

export function DownloadCvButton({
  className,
  buttonRef,
  "data-rise": dataRise,
  style,
}: {
  className?: string;
  buttonRef?: Ref<HTMLAnchorElement>;
  "data-rise"?: string;
  style?: CSSProperties;
}) {
  return (
    <CtaHoverAnchor
      ref={buttonRef}
      href={about.cvHref}
      download="David Arreba - CV.pdf"
      variant="secondary"
      className={["download-cv-button w-fit", CTA_BUTTON_TYPE, className]
        .filter(Boolean)
        .join(" ")}
      data-rise={dataRise}
      style={style}
    >
      Download cv
      <DownloadIcon className="shrink-0" />
    </CtaHoverAnchor>
  );
}
