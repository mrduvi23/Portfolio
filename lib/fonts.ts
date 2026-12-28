import localFont from "next/font/local";

/**
 * Satoshi variable (Fontshare / Indian Type Foundry).
 * One roman file and one italic file cover weights 300–900, including 450.
 * Static cuts were removed so the page does not download both.
 * Italics are used by .type-quote and the kickoff-board <em>s.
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
