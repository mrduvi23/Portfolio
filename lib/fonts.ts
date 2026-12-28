import localFont from "next/font/local";

/**
 * Satoshi variable (Fontshare / Indian Type Foundry).
 * The roman variable file covers weights 300–900, including 450.
 * Italic is declared in globals.css and is not preloaded, because Home
 * and About never paint italic text.
 * Italics are used by .type-quote and the kickoff-board <em>s.
 */
export const satoshi = localFont({
  src: [
    {
      path: "../public/fonts/Satoshi-Variable.woff2",
      weight: "300 900",
      style: "normal",
    },
  ],
  variable: "--font-satoshi",
  display: "swap",
});
