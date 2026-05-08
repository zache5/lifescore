// Generates a personalized share image PNG from a base64url-encoded result payload.
// Called from the results page "Open shareable image" button.
import { ImageResponse } from "next/og";
import { decodeShare } from "../../lib/share";
import { calculateScore, getScoreColor, getScoreLabel } from "../../data/scoring";
import { categories } from "../../data/questions";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const r = url.searchParams.get("r") || "";
  const payload = decodeShare(r);
  if (!payload) {
    return new Response("Invalid or missing result payload", { status: 400 });
  }
  const result = calculateScore(payload.answers, payload.age);
  const scoreLabel = getScoreLabel(result.overall);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "linear-gradient(180deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)",
          padding: "60px 56px",
          fontFamily: "system-ui, -apple-system, sans-serif",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", marginBottom: 16 }}>
          <span style={{ fontSize: 28, fontWeight: 800, color: "#ffffff", letterSpacing: "-0.02em", display: "flex" }}>
            <span style={{ display: "flex" }}>Life</span>
            <span style={{ color: "#fbbf24", display: "flex" }}>Score</span>
          </span>
        </div>
        <div style={{ display: "flex", fontSize: 16, color: "#c7d2fe", letterSpacing: "0.18em", textTransform: "uppercase", marginBottom: 24 }}>
          My Life Score
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginBottom: 8 }}>
          <span
            style={{
              display: "flex",
              fontSize: 200,
              fontWeight: 900,
              lineHeight: 1,
              color: "#ffffff",
              letterSpacing: "-0.04em",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {String(result.overall)}
          </span>
          <span style={{ display: "flex", fontSize: 36, fontWeight: 600, color: "#c7d2fe" }}>/ 100</span>
        </div>
        <div style={{ display: "flex", fontSize: 28, fontWeight: 700, color: "#ffffff", marginBottom: 6 }}>
          {result.archetype}
        </div>
        <div style={{ display: "flex", fontSize: 20, color: "#c7d2fe", marginBottom: 32 }}>
          <span style={{ display: "flex" }}>{scoreLabel}</span>
          <span style={{ display: "flex", margin: "0 12px" }}>·</span>
          <span style={{ display: "flex" }}>Top {100 - result.overallPercentile}% for ages {result.ageBracket}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 28 }}>
          {result.categories.map((c) => {
            const catInfo = categories.find((cc) => cc.id === c.id);
            return (
              <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ display: "flex", width: 130, fontSize: 16, color: "#c7d2fe" }}>{catInfo?.name ?? c.id}</div>
                <div
                  style={{
                    display: "flex",
                    flex: 1,
                    height: 10,
                    borderRadius: 999,
                    background: "rgba(255,255,255,0.15)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      width: `${c.score}%`,
                      height: 10,
                      borderRadius: 999,
                      background: c.color,
                    }}
                  />
                </div>
                <div style={{ display: "flex", width: 40, justifyContent: "flex-end", fontSize: 18, fontWeight: 700, color: "#ffffff" }}>
                  {String(c.score)}
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: "auto",
            paddingTop: 24,
            borderTop: "1px solid rgba(255,255,255,0.18)",
          }}
        >
          <span style={{ display: "flex", fontSize: 18, color: "#c7d2fe" }}>How ready is your life?</span>
          <span style={{ display: "flex", fontSize: 18, fontWeight: 700, color: "#fbbf24" }}>lifescore.app</span>
        </div>
      </div>
    ),
    { width: 1080, height: 1080 }
  );
}
