import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

export const alt = `${SITE_NAME} — Krahaso çmimet në Kosovë / Compare prices in Kosovo`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "linear-gradient(135deg, #0b1f3a 0%, #123056 55%, #0b1f3a 100%)",
          color: "white",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: "-0.04em",
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: "#ea580c",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 28,
            }}
          >
            ↗
          </div>
          {SITE_NAME}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.05, letterSpacing: "-0.04em" }}>
            Krahaso çmimet në Kosovë
          </div>
          <div style={{ fontSize: 32, color: "rgba(255,255,255,0.78)" }}>
            Compare prices in Kosovo · Telefona, laptopë, TV
          </div>
        </div>
        <div style={{ display: "flex", gap: 24, fontSize: 22, color: "rgba(255,255,255,0.7)" }}>
          <span>Kosovë</span>
          <span>·</span>
          <span>Shqipëri</span>
          <span>·</span>
          <span>EUR</span>
        </div>
      </div>
    ),
    size,
  );
}
