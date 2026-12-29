import type { CSSProperties } from "react";
import { CtaHoverAnchor } from "@/components/CtaHoverFill";
import { DownloadIcon } from "@/components/icons/DownloadIcon";
import { about } from "@/lib/about";
import "./download-cv-button.css";

export const CTA_BUTTON_TYPE =
  "inline-flex items-center gap-1 rounded-[2px] py-[8px] pl-[12px] pr-[8px] text-[0.875rem] font-[550] leading-[1.25rem] tracking-[-0.015em] transition-colors duration-[250ms]";

export function DownloadCvButton({
  className,
  "data-rise": dataRise,
  style,
}: {
  className?: string;
  "data-rise"?: string;
  style?: CSSProperties;
}) {
  return (
    <CtaHoverAnchor
      href={about.cvHref}
      download="David Arreba - CV.pdf"
      variant="secondary"
      className={["download-cv-button site-hit-link relative w-fit", CTA_BUTTON_TYPE, className]
        .filter(Boolean)
        .join(" ")}
      data-rise={dataRise}
      style={style}
    >
      Download resume
      <DownloadIcon className="shrink-0" />
    </CtaHoverAnchor>
  );
}
