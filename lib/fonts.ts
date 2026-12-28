import localFont from "next/font/local";

/**
 * Zalando Sans variable, self-hosted from the Google Fonts latin files.
 * One roman file and one italic file cover weights 200–900, including 300, 350, and 400.
 * Italics are used by .type-quote and the kickoff-board <em>s.
 */
export const zalandoSans = localFont({
  src: [
    {
      path: "../public/fonts/zalando/ZalandoSans-Latin.woff2",
      weight: "200 900",
      style: "normal",
    },
    {
      path: "../public/fonts/zalando/ZalandoSans-Italic-Latin.woff2",
      weight: "200 900",
      style: "italic",
    },
  ],
  variable: "--font-zalando",
  display: "swap",
});
