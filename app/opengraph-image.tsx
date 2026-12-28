import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/lib/content";

export const alt = site.defaultTitle;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const satoshiMedium = await readFile(
    join(process.cwd(), "lib/og-satoshi-medium.ttf"),
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#fdfdfd",
          color: "#3d3d3d",
          padding: "72px 80px",
          fontFamily: "Satoshi",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 28,
            fontWeight: 500,
            letterSpacing: "-0.04em",
          }}
        >
          DAVID.A
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              display: "flex",
              fontSize: 64,
              fontWeight: 500,
              letterSpacing: "-0.03em",
              lineHeight: 1.12,
              maxWidth: 920,
            }}
          >
            Product designer
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 28,
              fontWeight: 500,
              color: "#8a8a8a",
              letterSpacing: "-0.01em",
            }}
          >
            Design systems and digital product craft
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Satoshi",
          data: satoshiMedium,
          style: "normal",
          weight: 500,
        },
      ],
    },
  );
}
