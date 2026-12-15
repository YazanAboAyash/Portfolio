/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import {
  OG_IMAGE_LABELS,
  OG_IMAGE_SIZE,
  seoConfigEN,
} from "@/data/configs/seo";
import { message } from "@/lib/mcp/portfolio-tools";
import type { OgImageKey } from "@/types/configs/seo";

/**
 * Social preview cards (`/og/<key>.png`), rendered once at build time. The
 * `.png` suffix keeps them out of `proxy.ts` and under the static-asset cache
 * rule, like a file in `public/`. Text is English: crawlers carry no locale
 * cookie, and a card only repeats the name and a nav label.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

const KEYS = Object.keys(OG_IMAGE_LABELS) as OgImageKey[];

export function generateStaticParams() {
  return KEYS.map((key) => ({ image: `${key}.png` }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ image: string }> },
) {
  const { image } = await params;
  const key = KEYS.find((k) => `${k}.png` === image);
  if (!key) return new Response(null, { status: 404 });

  const labelKey = OG_IMAGE_LABELS[key];
  const label = labelKey ? message(labelKey) : null;
  const { name, jobTitle } = seoConfigEN.structured;
  const domain = new URL(seoConfigEN.siteUrl).hostname.replace(/^www\./, "");
  const portrait = await readFile(
    join(process.cwd(), "public/portrait-dark.jpg"),
  );
  const portraitSrc = `data:image/jpeg;base64,${portrait.toString("base64")}`;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "#0a0a0a",
        color: "#fafafa",
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 0 64px 72px",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 26,
            letterSpacing: 4,
            color: "#a3a3a3",
          }}
        >
          COLDBYDEFAULT™
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: label ? 96 : 76,
              lineHeight: 1.05,
              letterSpacing: -2,
            }}
          >
            {label ?? name}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 24,
              fontSize: 32,
              color: "#a3a3a3",
            }}
          >
            {label ? name : jobTitle}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", fontSize: 26 }}>
          <div
            style={{
              width: 36,
              height: 2,
              marginRight: 16,
              background: "#fafafa",
            }}
          />
          {domain}
        </div>
      </div>
      <div style={{ display: "flex", position: "relative", width: 440 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain img only */}
        <img
          src={portraitSrc}
          alt=""
          width={440}
          height={OG_IMAGE_SIZE.height}
          style={{ objectFit: "cover" }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 160,
            height: "100%",
            background: "linear-gradient(to right, #0a0a0a, transparent)",
          }}
        />
      </div>
    </div>,
    OG_IMAGE_SIZE,
  );
}
