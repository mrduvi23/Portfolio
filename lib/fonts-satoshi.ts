import localFont from "next/font/local";

/**
 * Satoshi variable (Fontshare / Indian Type Foundry).
 * Kept so the preview can switch back. Not imported by the root layout,
 * so these files are not downloaded while Plus Jakarta Sans is active.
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
