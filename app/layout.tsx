import type { Metadata, Viewport } from "next";
import { CaseStudyIndexOutlet } from "@/components/case-study/CaseStudyIndexOutlet";
import { CaseStudyRhythmTools } from "@/components/case-study/CaseStudyRhythmTools";
import { CustomCursor } from "@/components/CustomCursor";
import { LoaderGateScript } from "@/components/LoaderGateScript";
import { MediaLoaderBoot } from "@/components/media/MediaLoaderBoot";
import { PageTransition } from "@/components/PageTransition";
import { SessionLoader } from "@/components/SessionLoader";
import { SiteHeader } from "@/components/SiteHeader";
import { SmoothScroll } from "@/components/SmoothScroll";
import { site } from "@/lib/content";
import { plusJakartaSans } from "@/lib/fonts";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fdfdfd",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.darreba.space"),
  title: {
    default: site.defaultTitle,
    template: site.titleTemplate,
  },
  description: site.description,
  icons: {
    icon: [
      { url: "/favicon.webp", type: "image/webp" },
      { url: "/favicon.png", type: "image/png" },
    ],
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: site.url,
    siteName: site.name,
    title: site.defaultTitle,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: site.defaultTitle,
    description: site.description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakartaSans.variable} antialiased`}>
      <head>
        <LoaderGateScript />
        <MediaLoaderBoot />
      </head>
      <body className="relative flex min-h-svh flex-col font-sans">
        <a href="#main-content" className="skip-to-content type-label">
          Skip to content
        </a>
        <SessionLoader />
        <SmoothScroll />
        <SiteHeader />
        <CaseStudyIndexOutlet />
        <PageTransition>
          <div className="site-main flex min-h-0 flex-1 flex-col">{children}</div>
        </PageTransition>
        <CustomCursor />
        <CaseStudyRhythmTools
          guidesDefault={
            process.env.VERCEL_ENV === "preview" ||
            process.env.NODE_ENV !== "production"
          }
        />
      </body>
    </html>
  );
}
