"use client";

// Print-optimized standalone report. Loaded at /report#r=<encoded>.
// Designed for paper / PDF: no interactivity, every section expanded, explicit
// page breaks, conservative typography. Also browseable as a clean web view.
//
// The "Download PDF" button on the main results page links here with ?print=1
// so the page auto-fires window.print() once data is loaded.

import { useEffect, useMemo, useState } from "react";
import { decodeShare } from "../lib/share";
import { calculateScore, getScoreLabel } from "../data/scoring";
import type { ScoreResult } from "../data/scoring";
import { getInsight } from "../data/insights";
import { getActionPlan } from "../data/actionPlans";
import { categories } from "../data/questions";
import { buildRoadmap } from "../lib/roadmap";
import {
  emergencyFundCalc, match401kCalc, savingsProjection, probateCalc,
  identityTheftCalc, rentersInsuranceCalc, costOfInactionHeadline,
} from "../lib/calculations";
import { getCategoryBenchmark, getAgeBracketContext } from "../data/benchmarkResearch";
import { scripts } from "../data/scripts";
import { getProfileInsights } from "../lib/profileInsights";

interface Loaded {
  age: number;
  income: string;
  savings: string;
  dependents: string;
  result: ScoreResult;
}

export default function ReportPage() {
  const [data, setData] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const shared = decodeShare(window.location.hash);
    if (!shared) {
      setError("No report data found in URL. Open this from your unlocked results page.");
      return;
    }
    setData({
      age: shared.age,
      income: shared.income || "",
      savings: shared.savings || "",
      dependents: shared.dependents || "",
      result: calculateScore(shared.answers, shared.age),
    });
  }, []);

  // Auto-print when ?print=1 is present and data has rendered.
  useEffect(() => {
    if (!data || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("print") === "1") {
      // Wait for layout, then trigger native print dialog. User picks "Save as PDF".
      const t = setTimeout(() => window.print(), 600);
      return () => clearTimeout(t);
    }
  }, [data]);

  if (error) {
    return <main className="min-h-screen flex items-center justify-center p-8 text-center"><p className="text-sm" style={{ color: "var(--text-secondary)" }}>{error}</p></main>;
  }
  if (!data) {
    return <main className="min-h-screen flex items-center justify-center p-8 text-center"><p className="text-sm" style={{ color: "var(--text-muted)" }}>Loading your report…</p></main>;
  }

  return <Report data={data} />;
}

function Report({ data }: { data: Loaded }) {
  const { age, income, savings, dependents, result } = data;
  const dateStr = useMemo(() => {
    const d = new Date();
    return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  }, []);
  const profileInsights = useMemo(
    () => getProfileInsights(result, age, savings, dependents),
    [result, age, savings, dependents]
  );
  const phases = useMemo(() => buildRoadmap(result), [result]);
  const inaction = useMemo(
    () => costOfInactionHeadline(income, age, savings, dependents),
    [income, age, savings, dependents]
  );
  const calcs = useMemo(() => {
    const out: { id: string; label: string; rows: ReturnType<typeof emergencyFundCalc> }[] = [];
    const cat = (id: string) => result.categories.find((c) => c.id === id);
    if ((cat("financial")?.score ?? 100) < 60) {
      out.push({ id: "financial", label: "Financial: emergency fund math", rows: emergencyFundCalc(income, savings) });
      out.push({ id: "match", label: "Financial: cost of skipping the 401(k) match", rows: match401kCalc(income, age) });
      out.push({ id: "save", label: "Financial: what consistent saving compounds to", rows: savingsProjection(300) });
    }
    if ((cat("legal")?.score ?? 100) < 60) {
      out.push({ id: "legal", label: "Legal: probate and estate exposure", rows: probateCalc(savings, dependents) });
    }
    if ((cat("digital")?.score ?? 100) < 60) {
      out.push({ id: "digital", label: "Digital: identity theft economics", rows: identityTheftCalc() });
    }
    if ((cat("housing")?.score ?? 100) < 60) {
      out.push({ id: "housing", label: "Housing: renters insurance value math", rows: rentersInsuranceCalc(income) });
    }
    return out;
  }, [result, income, savings, dependents, age]);
  const orderedPlans = useMemo(() => {
    const ordered = [...result.categories].sort((a, b) => a.score - b.score);
    return ordered.flatMap((c) => getActionPlan(c.id, c.score, age, savings, dependents).map((p) => ({ category: c, plan: p })));
  }, [result, age, savings, dependents]);
  const orderedBenchmarks = useMemo(
    () => [...result.categories].sort((a, b) => a.score - b.score),
    [result]
  );
  const relevantScripts = useMemo(() => {
    const weakIds = new Set([...result.categories].sort((a, b) => a.score - b.score).slice(0, 5).map((c) => c.id));
    const ids = new Set([...weakIds, "legal", "career"]);
    return scripts.filter((s) => ids.has(s.category));
  }, [result]);

  return (
    <main className="report-root">
      {/* Sticky toolbar - hidden in print */}
      <div className="report-toolbar no-print">
        <span className="report-toolbar-brand">Life<span>Score</span> · Print preview</span>
        <button onClick={() => window.print()} className="report-toolbar-btn">Print or save as PDF</button>
      </div>

      {/* Cover page */}
      <section className="report-page report-cover">
        <header className="report-cover-header">
          <p className="report-brand">Life<span>Score</span></p>
          <p className="report-cover-meta">Personalized 90-day plan · {dateStr}</p>
        </header>
        <div className="report-cover-body">
          <p className="report-cover-eyebrow">YOU ARE</p>
          <h1 className="report-archetype">{result.archetype}</h1>
          <p className="report-archetype-desc">{result.archetypeDescription}</p>
          <div className="report-score-block">
            <span className="report-score-num">{result.overall}</span>
            <span className="report-score-denom">/ 100</span>
          </div>
          <p className="report-score-label">{getScoreLabel(result.overall)} · Top {100 - result.overallPercentile}% for ages {result.ageBracket}</p>
        </div>
        <footer className="report-cover-footer">
          <p>Bookmark this report. The URL in your browser is your permanent access link.</p>
        </footer>
      </section>

      {/* Executive summary */}
      <section className="report-page">
        <h2 className="report-h2">Executive summary</h2>

        <div className="report-grid-2">
          <div>
            <h3 className="report-h3">Where you're ahead</h3>
            {result.topStrengths.length > 0 ? (
              <ul className="report-list">
                {result.topStrengths.map((c) => (
                  <li key={c.id}><strong>{c.label}</strong> · +{c.diff} vs peers · {c.score}/100</li>
                ))}
              </ul>
            ) : <p className="report-muted">No category is meaningfully ahead of peers right now.</p>}
          </div>
          <div>
            <h3 className="report-h3">Biggest gaps to close</h3>
            {result.topGaps.length > 0 ? (
              <ul className="report-list">
                {result.topGaps.map((c) => (
                  <li key={c.id}><strong>{c.label}</strong> · {c.diff} vs peers · {c.score}/100</li>
                ))}
              </ul>
            ) : <p className="report-muted">No category is meaningfully behind peers right now.</p>}
          </div>
        </div>

        {profileInsights.length > 0 && (
          <>
            <h3 className="report-h3 report-h3-spaced">Based on your profile</h3>
            <div className="report-stack">
              {profileInsights.slice(0, 3).map((insight, i) => (
                <p key={i} className="report-body">{insight.body}</p>
              ))}
            </div>
          </>
        )}

        <h3 className="report-h3 report-h3-spaced">Cost of doing nothing</h3>
        <p className="report-callout"><strong>Roughly ${inaction.dollars.toLocaleString()} over the next 5 years</strong></p>
        <ul className="report-list">
          {inaction.bullets.map((b, i) => (<li key={i}>{b}</li>))}
        </ul>
        <p className="report-fineprint">Estimates based on your income range, savings, age, and dependents.</p>

        <h3 className="report-h3 report-h3-spaced">Category scores</h3>
        <table className="report-table">
          <thead><tr><th>Category</th><th>You</th><th>Peers</th><th>Diff</th><th>Status</th></tr></thead>
          <tbody>
            {result.categories.map((c) => (
              <tr key={c.id}>
                <td><strong>{c.label}</strong></td>
                <td className="report-num">{c.score}</td>
                <td className="report-num">{c.peerAvg}</td>
                <td className="report-num">{c.diff > 0 ? "+" : ""}{c.diff}</td>
                <td>{c.status === "ahead" ? "Ahead" : c.status === "behind" ? "Behind" : "On track"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* 90-day plan */}
      <section className="report-page">
        <h2 className="report-h2">Your 90-day plan</h2>
        <p className="report-body">
          Items are sequenced by impact and dependency. Quick wins first, foundation second, deeper work last.
          Mark items off in the live web version of this report; this PDF is your offline reference.
        </p>
        {phases.map((phase) => (
          <div key={phase.id} className="report-phase">
            <h3 className="report-h3">{phase.label} — {phase.subtitle}</h3>
            <ul className="report-checklist">
              {phase.items.map((item) => (
                <li key={item.id}>
                  <span className="report-checkbox">☐</span>
                  <div>
                    <p className="report-task-title"><strong>{item.title}</strong> <span className="report-task-meta">· {item.effort}</span></p>
                    <p className="report-task-detail">{item.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {/* Action plans (deep dives) */}
      {orderedPlans.length > 0 && (
        <section className="report-page">
          <h2 className="report-h2">Deep-dive action plans</h2>
          <p className="report-body">
            For each weak category, here's the full plan with steps, tools, costs, and the reasoning for why this matters now.
          </p>
          {orderedPlans.map(({ category, plan }, i) => (
            <article key={`${category.id}-${i}`} className="report-plan">
              <p className="report-plan-cat">{category.label}</p>
              <h3 className="report-h3">{plan.title}</h3>
              <p className="report-plan-meta">{plan.difficulty} · {plan.timeEstimate} · {plan.cost}</p>
              <p className="report-body report-italic">{plan.whyNow}</p>
              <ol className="report-numlist">
                {plan.steps.map((step, j) => <li key={j}>{step}</li>)}
              </ol>
              {plan.tools.length > 0 && (
                <>
                  <p className="report-h4">Tools to try</p>
                  <ul className="report-list">
                    {plan.tools.map((tool) => (
                      <li key={tool.name}><strong>{tool.name}</strong> · {tool.cost}</li>
                    ))}
                  </ul>
                </>
              )}
            </article>
          ))}
        </section>
      )}

      {/* Calculations */}
      {calcs.length > 0 && (
        <section className="report-page">
          <h2 className="report-h2">The numbers, on you</h2>
          <p className="report-body">Calculations using your income range, savings, age, and dependents. Math sources cited per row.</p>
          {calcs.map((c) => (
            <div key={c.id} className="report-calc">
              <h3 className="report-h3">{c.label}</h3>
              <table className="report-table report-table-compact">
                <tbody>
                  {c.rows.map((row, i) => (
                    <tr key={i}>
                      <td>
                        <strong>{row.label}</strong>
                        {row.detail && <p className="report-fineprint">{row.detail}</p>}
                        {row.source && <p className="report-fineprint report-italic">Source: {row.source}</p>}
                      </td>
                      <td className="report-num">{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </section>
      )}

      {/* Benchmark deep dive */}
      <section className="report-page">
        <h2 className="report-h2">Where everyone else stands</h2>
        <p className="report-body">Sourced population data behind your score. Numbers come from public surveys cited inline.</p>
        {orderedBenchmarks.map((c) => {
          const bench = getCategoryBenchmark(c.id);
          const ageContext = getAgeBracketContext(c.id, result.ageBracket);
          if (!bench) return null;
          return (
            <article key={c.id} className="report-bench">
              <div className="report-bench-header">
                <h3 className="report-h3">{c.label}</h3>
                <p className="report-bench-score">You {c.score} · Peers {c.peerAvg}</p>
              </div>
              <p className="report-body">{bench.headline}</p>
              {ageContext && <p className="report-body report-italic">{ageContext}</p>}
              <ul className="report-list">
                {bench.stats.map((s, i) => (
                  <li key={i}><strong>{s.value}</strong> {s.label}</li>
                ))}
              </ul>
              <p className="report-fineprint">Sources: {[...new Set(bench.stats.map((s) => `${s.source} ${s.year}`))].join(" · ")}</p>
            </article>
          );
        })}
      </section>

      {/* Insights per category (from the free-tier insights file - the "what this means" / "why it matters" content) */}
      <section className="report-page">
        <h2 className="report-h2">Detailed breakdown</h2>
        <p className="report-body">For each category: what this means, why it matters, and what to do.</p>
        {result.categories.map((c) => {
          const insight = getInsight(c.id, c.score, c.peerAvg, result.ageBracket);
          return (
            <article key={c.id} className="report-cat">
              <h3 className="report-h3">{c.label} — {c.score}/100 · {c.status === "ahead" ? "Ahead" : c.status === "behind" ? "Behind" : "On track"}</h3>
              <p className="report-h4">What this means</p>
              <p className="report-body">{insight.whatThisMeans}</p>
              <p className="report-h4">Why it matters</p>
              <p className="report-body">{insight.whyItMatters}</p>
              <p className="report-h4">What to do</p>
              <ol className="report-numlist">
                {insight.actionSteps.map((step, j) => <li key={j}>{step}</li>)}
              </ol>
              <p className="report-fineprint">Time to fix: {insight.timeToFix} · Cost: {insight.potentialCost}</p>
            </article>
          );
        })}
      </section>

      {/* Scripts */}
      {relevantScripts.length > 0 && (
        <section className="report-page">
          <h2 className="report-h2">What to actually say</h2>
          <p className="report-body">Conversation scripts for the moments where wording matters. Edit, copy, send.</p>
          {relevantScripts.map((s) => {
            const cat = categories.find((cc) => cc.id === s.category);
            return (
              <article key={s.id} className="report-script">
                <p className="report-bench-score">{cat?.label ?? s.category}</p>
                <h3 className="report-h3">{s.title}</h3>
                <p className="report-body report-italic">{s.context}</p>
                <pre className="report-script-body">{s.body}</pre>
                {s.notes && <p className="report-fineprint">{s.notes}</p>}
              </article>
            );
          })}
        </section>
      )}

      {/* Final */}
      <section className="report-page">
        <h2 className="report-h2">Keep this report</h2>
        <p className="report-body">
          The unique URL in your browser is your permanent access link. Paste it into your password manager or email it to yourself. It works on any device, opens to the full unlocked report, and lets you check off plan items as you complete them.
        </p>
        <p className="report-fineprint">
          Benchmarks are sourced from Federal Reserve SCF + SHED, BLS, Pew, CDC, Caring.com, FEMA, Cigna, AEI, and FICO. LifeScore is not financial, legal, or medical advice. Always re-verify specific numbers against the latest data before acting on them.
        </p>
      </section>
    </main>
  );
}
