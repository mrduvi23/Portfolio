import type { ReactNode } from "react";

/** Inline-size container so the media slot can snap its height to the 4px lattice. */
export function CaseStudyRhythmMedia({ children }: { children: ReactNode }) {
  return <div className="cs-rhythm-media">{children}</div>;
}
