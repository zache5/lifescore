"use client";

import { useRef } from "react";
import type { ScoreResult } from "../data/scoring";
import { getScoreColor } from "../data/scoring";
import { categories } from "../data/questions";

// Generates a visual share card that users can screenshot
// Designed for Instagram Stories (vertical) and Twitter/general (horizontal)

export default function ShareCard({ result }: { result: ScoreResult }) {
  const scoreColor = getScoreColor(result.overall);

  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow-lg)" }}>
      {/* Header */}
      <div className="p-6 text-center" style={{ background: "linear-gradient(135deg, #1e1b4b, #312e81, #4338ca)" }}>
        <p className="text-xs font-medium text-indigo-300 uppercase tracking-widest mb-2">My Life Score</p>
        <div className="text-5xl font-black text-white mb-1">{result.overall}</div>
        <p className="text-sm text-indigo-200">{result.archetype}</p>
      </div>

      {/* Category bars */}
      <div className="p-5 space-y-2.5">
        {result.categories.map((cat) => {
          const catInfo = categories.find((c) => c.id === cat.id);
          return (
            <div key={cat.id} className="flex items-center gap-3">
              <div className="w-[72px] text-[11px] font-medium truncate" style={{ color: "var(--text-secondary)" }}>
                {catInfo?.name ?? cat.id}
              </div>
              <div className="flex-1 h-[6px] rounded-full overflow-hidden" style={{ background: "#e8e4df" }}>
                <div className="h-full rounded-full" style={{ width: `${cat.score}%`, background: cat.color }} />
              </div>
              <div className="w-7 text-right text-[11px] font-bold tabular-nums" style={{ color: "var(--text)" }}>
                {cat.score}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="px-5 pb-4 pt-1 flex items-center justify-between">
        <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>
          Top {100 - result.overallPercentile}% for ages {result.ageBracket}
        </span>
        <span className="text-[10px] font-semibold" style={{ color: "var(--accent)" }}>
          lifescore.app
        </span>
      </div>
    </div>
  );
}