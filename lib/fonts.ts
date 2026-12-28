import localFont from "next/font/local";
import { Plus_Jakarta_Sans } from "next/font/google";

/**
 * Plus Jakarta Sans variable (Google Fonts).
 * Omitting a static weight list and requesting the variable axis loads 200–800,
 * so 450 interpolates instead of snapping to 400 or 500.
 * Italics are used by .type-quote and the kickoff-board <em>s.
 */
export const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: "variable",
  style: ["normal", "italic"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

/**
 * Satoshi variable (Fontshare / Indian Type Foundry).
 * Kept in the repo so the preview can switch back. Not applied on <html>.
 * One roman file and one italic file cover weights 300–900, including 450.
 */
export const satoshi = localFont({
  src: [
    {
      path: "../public/fonts/Satoshi-Variable.woff2",
      weight: "300 900",
      style: "normal",
    },
    {
      path: "../public/fonts/Satoshi-VariableItalic.woff2",
      weight: "300 900",
      style: "italic",
    },
  ],
  variable: "--font-satoshi",
  display: "swap",
});
