import { Plus_Jakarta_Sans } from "next/font/google";

/**
 * Plus Jakarta Sans variable (Google Fonts).
 * Weight is omitted so the full variable axis loads and 450 / 550 / 600
 * interpolate instead of snapping to a static cut.
 * Italics are used by .type-quote and the kickoff-board <em>s.
 */
export const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});
