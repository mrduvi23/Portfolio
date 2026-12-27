import { CtaIridescentButton } from "@/components/CtaIridescentButton";
import { DownloadIcon } from "@/components/icons/DownloadIcon";
import { about } from "@/lib/about";
import "./download-cv-button.css";

export const CTA_BUTTON_TYPE =
  "inline-flex items-center gap-1 rounded-[2px] py-[4px] pl-[12px] pr-[8px] text-[16px] font-medium leading-[1.5] tracking-[-0.015em] outline-offset-4 transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-primitives-grey-70)]";

export function DownloadCvButton() {
  return (
    <CtaIridescentButton
      variant="secondary"
      href={about.cvHref}
      download="David Arreba - CV.pdf"
      className={`download-cv-button w-fit ${CTA_BUTTON_TYPE}`}
    >
      Download cv
      <DownloadIcon className="shrink-0" />
    </CtaIridescentButton>
  );
}
