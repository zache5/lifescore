import { ImageResponse } from "next/og";

export const alt = "LifeScore — see where you stand across 8 areas of life";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "linear-gradient(135deg, #faf9f7 0%, #f5f0eb 100%)",
          padding: "72px 80px",
          fontFamily: "system-ui, -apple-system, sans-serif",
          color: "#1a1a2e",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", marginBottom: 56 }}>
          <span style={{ fontSize: 32, fontWeight: 800, letterSpacing: "-0.02em", display: "flex" }}>
            <span style={{ display: "flex" }}>Life</span>
            <span style={{ color: "#4f46e5", display: "flex" }}>Score</span>
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 76,
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              maxWidth: 920,
              marginBottom: 28,
            }}
          >
            <span style={{ display: "flex" }}>How ready is your life,</span>
            <span style={{ color: "#4f46e5", display: "flex" }}>really?</span>
          </div>
          <div style={{ display: "flex", fontSize: 30, color: "#4a4a68", lineHeight: 1.35, maxWidth: 880 }}>
            See where you stand vs. others your age across 8 areas: money, career, digital security, legal, health, safety net, housing, and growth.
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 48 }}>
          <div style={{ display: "flex", gap: 40, color: "#8e8ea0", fontSize: 22 }}>
            <span style={{ display: "flex" }}>3 minutes</span>
            <span style={{ display: "flex" }}>No signup</span>
            <span style={{ display: "flex" }}>Free report</span>
          </div>
          <div style={{ display: "flex", gap: 24, color: "#8e8ea0", fontSize: 18 }}>
            <span style={{ display: "flex" }}>Federal Reserve</span>
            <span style={{ display: "flex" }}>Pew Research</span>
            <span style={{ display: "flex" }}>CDC</span>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
