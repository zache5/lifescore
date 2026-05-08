"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertCircle, Calculator, MessageSquare, BarChart3, FileText,
  ListChecks, ChevronDown, ArrowRight, ChevronUp, CheckCircle,
} from "lucide-react";
import type { ScoreResult } from "../data/scoring";
import { buildRoadmap } from "../lib/roadmap";
import {
  emergencyFundCalc, match401kCalc, savingsProjection, probateCalc,
  identityTheftCalc, rentersInsuranceCalc, costOfInactionHeadline,
} from "../lib/calculations";
import { getCategoryBenchmark, getAgeBracketContext } from "../data/benchmarkResearch";
import { scripts } from "../data/scripts";
import ProgressChecklist from "./ProgressChecklist";
import { categories } from "../data/questions";

// Sections users can jump to. The keys match the anchor IDs below.
const SECTIONS = [
  { id: "premium-cost", label: "Cost of inaction", icon: AlertCircle },
  { id: "premium-plan", label: "90-day plan", icon: ListChecks },
  { id: "premium-numbers", label: "Numbers on you", icon: Calculator },
  { id: "premium-benchmarks", label: "Population data", icon: BarChart3 },
  { id: "premium-scripts", label: "Scripts", icon: MessageSquare },
] as const;

export default function PremiumPlan({ result, age, income, savings, dependents, runId, justUnlocked = false }: {
  result: ScoreResult;
  age: number;
  income: string;
  savings: string;
  dependents: string;
  runId: string;
  justUnlocked?: boolean;
}) {
  const phases = useMemo(() => buildRoadmap(result), [result]);
  const inaction = useMemo(
    () => costOfInactionHeadline(income, age, savings, dependents),
    [income, age, savings, dependents]
  );

  // Pull personalized calculations only for the categories that need attention.
  const calcs = useMemo(() => {
    const out: { id: string; label: string; rows: ReturnType<typeof emergencyFundCalc> }[] = [];
    const cat = (id: string) => result.categories.find((c) => c.id === id);
    if ((cat("financial")?.score ?? 100) < 60) {
      out.push({ id: "financial", label: "Financial: the math on your buffer", rows: emergencyFundCalc(income, savings) });
      out.push({ id: "match", label: "Financial: the cost of skipping the 401(k) match", rows: match401kCalc(income, age) });
      out.push({ id: "save", label: "Financial: what consistent saving looks like", rows: savingsProjection(300) });
    }
    if ((cat("legal")?.score ?? 100) < 60) {
      out.push({ id: "legal", label: "Legal: your probate and estate exposure", rows: probateCalc(savings, dependents) });
    }
    if ((cat("digital")?.score ?? 100) < 60) {
      out.push({ id: "digital", label: "Digital: identity theft economics", rows: identityTheftCalc() });
    }
    if ((cat("housing")?.score ?? 100) < 60) {
      out.push({ id: "housing", label: "Housing: renters insurance value math", rows: rentersInsuranceCalc(income) });
    }
    return out;
  }, [result, income, savings, dependents, age]);

  // Pull scripts for whichever categories need them most.
  const relevantScripts = useMemo(() => {
    const weakIds = new Set(
      [...result.categories]
        .sort((a, b) => a.score - b.score)
        .slice(0, 5)
        .map((c) => c.id)
    );
    const ids = new Set([...weakIds, "legal", "career"]);
    return scripts.filter((s) => ids.has(s.category));
  }, [result]);

  // Order benchmarks weakest-first so the user sees their biggest gap explained first.
  const orderedCategoriesForBenchmarks = useMemo(
    () => [...result.categories].sort((a, b) => a.score - b.score),
    [result]
  );

  return (
    <div className="space-y-6">
      {/* Welcome banner: shown only on the first load after Stripe verification.
          Gives users a clear "you're in, here's where to start" moment. */}
      {justUnlocked && (
        <motion.div
          className="rounded-2xl p-6 sm:p-7 border-2 no-print"
          style={{ borderColor: "var(--green)", background: "var(--green-light)", boxShadow: "var(--shadow-md)" }}
          initial={{ opacity: 0, y: -8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "var(--green)", color: "#ffffff" }} aria-hidden="true">
              <CheckCircle size={22} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-widest mb-1" style={{ color: "var(--green)" }}>You're in</p>
              <h3 className="heading-serif text-2xl sm:text-3xl mb-2" style={{ color: "var(--text)" }}>Welcome to your full plan</h3>
              <p className="text-sm leading-relaxed mb-4" style={{ color: "var(--text-secondary)" }}>
                Your unlock is permanent and tied to this URL. Bookmark this page or scroll down to email yourself a copy. Below you'll find your 90-day plan, personalized math, sourced data, and conversation scripts.
              </p>
              <p className="text-sm font-semibold mb-3" style={{ color: "var(--text)" }}>Where to start: Week 1.</p>
              <a
                href="#premium-plan"
                className="inline-flex items-center gap-2 text-white font-semibold py-3 px-5 rounded-xl text-sm transition-transform hover:scale-[1.02]"
                style={{ background: "var(--accent)" }}
              >
                Take me to Week 1 <ArrowRight size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
        </motion.div>
      )}

      {/* Cost of inaction headline - the hook */}
      <motion.div
        id="premium-cost"
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        className="rounded-2xl p-6 sm:p-7 scroll-mt-20"
        style={{
          background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)",
          color: "#ffffff",
          boxShadow: "var(--shadow-xl)",
        }}
      >
        <div className="flex items-start gap-3 mb-3">
          <AlertCircle size={20} className="flex-shrink-0 mt-0.5" style={{ color: "#fbbf24" }} aria-hidden="true" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: "#c7d2fe" }}>The cost of doing nothing</p>
            <h3 className="heading-serif text-2xl sm:text-3xl mt-1">
              Roughly <span style={{ color: "#fbbf24" }}>${inaction.dollars.toLocaleString()}</span> over the next 5 years
            </h3>
          </div>
        </div>
        <ul className="mt-4 space-y-1.5">
          {inaction.bullets.map((b, i) => (
            <li key={i} className="text-sm flex items-start gap-2" style={{ color: "#e0e7ff" }}>
              <span aria-hidden="true" className="mt-2 w-1 h-1 rounded-full flex-shrink-0" style={{ background: "#fbbf24" }} />
              <span>{b}</span>
            </li>
          ))}
        </ul>
        <p className="text-xs mt-4" style={{ color: "#a5b4fc" }}>
          Estimates based on your inputs. Math sources cited in the calculations section.
        </p>
      </motion.div>

      {/* Report contents - jump links */}
      <ReportNav />

      {/* Sticky scroll-progress nav (mobile-friendly) */}
      <StickySectionNav />

      {/* Roadmap + checklist - the workflow */}
      <div id="premium-plan" className="scroll-mt-20">
        <ProgressChecklist phases={phases} runId={runId} />
      </div>

      {/* Personalized calculations - collapsible cards */}
      {calcs.length > 0 && (
        <Section id="premium-numbers" icon={Calculator} title="The numbers, on you" subtitle="Calculations using your income range, savings, age, and dependents.">
          {calcs.map((calc, i) => (
            <Collapsible key={calc.id} title={calc.label} defaultOpen={i === 0}>
              <ul className="space-y-2.5 pt-3">
                {calc.rows.map((row, j) => (
                  <li key={j} className="text-sm">
                    <div className="flex items-baseline justify-between gap-3">
                      <span style={{ color: "var(--text-secondary)" }}>{row.label}</span>
                      <span className="font-bold tabular-nums flex-shrink-0" style={{ color: "var(--text)" }}>{row.value}</span>
                    </div>
                    {row.detail && <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>{row.detail}</p>}
                    {row.source && <p className="text-[10px] mt-0.5 italic" style={{ color: "var(--text-muted)" }}>Source: {row.source}</p>}
                  </li>
                ))}
              </ul>
            </Collapsible>
          ))}
        </Section>
      )}

      {/* Benchmark deep dive - collapsible by category, weakest first expanded */}
      <Section id="premium-benchmarks" icon={BarChart3} title="Where everyone else stands" subtitle="The full population data behind your score, with sources.">
        {orderedCategoriesForBenchmarks.map((c, i) => {
          const bench = getCategoryBenchmark(c.id);
          const ageContext = getAgeBracketContext(c.id, result.ageBracket);
          if (!bench) return null;
          const headerRight = (
            <span className="text-xs font-semibold tabular-nums" style={{ color: c.color }}>
              You {c.score} / Peers {c.peerAvg}
            </span>
          );
          return (
            <Collapsible key={c.id} title={c.label} defaultOpen={i === 0} headerRight={headerRight}>
              <p className="text-sm mt-3 mb-2 leading-snug" style={{ color: "var(--text-secondary)" }}>{bench.headline}</p>
              {ageContext && (
                <p className="text-xs italic mb-3 leading-relaxed" style={{ color: "var(--text-muted)" }}>{ageContext}</p>
              )}
              <ul className="space-y-1.5">
                {bench.stats.map((s, j) => (
                  <li key={j} className="text-xs leading-relaxed flex items-baseline gap-3">
                    <span className="font-bold tabular-nums flex-shrink-0 min-w-[64px]" style={{ color: "var(--text)" }}>{s.value}</span>
                    <span style={{ color: "var(--text-secondary)" }}>{s.label}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[10px] mt-3 italic" style={{ color: "var(--text-muted)" }}>
                Sources: {[...new Set(bench.stats.map((s) => `${s.source} ${s.year}`))].join(" · ")}
              </p>
            </Collapsible>
          );
        })}
      </Section>

      {/* Scripts - collapsible, first expanded */}
      {relevantScripts.length > 0 && (
        <Section id="premium-scripts" icon={MessageSquare} title="What to actually say" subtitle="Scripts for the conversations people freeze on. Copy, edit, send.">
          {relevantScripts.map((s, i) => {
            const cat = categories.find((c) => c.id === s.category);
            const headerRight = (
              <span className="text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
                {cat?.label ?? s.category}
              </span>
            );
            return (
              <Collapsible key={s.id} title={s.title} defaultOpen={i === 0} headerRight={headerRight}>
                <p className="text-xs italic mt-3 mb-3" style={{ color: "var(--text-muted)" }}>{s.context}</p>
                <pre className="whitespace-pre-wrap text-xs leading-relaxed p-4 rounded-lg overflow-x-auto" style={{ background: "var(--bg)", color: "var(--text)", fontFamily: "var(--font-inter), -apple-system, sans-serif", border: "1px solid var(--border)" }}>{s.body}</pre>
                {s.notes && <p className="text-xs mt-2" style={{ color: "var(--text-secondary)" }}>{s.notes}</p>}
              </Collapsible>
            );
          })}
        </Section>
      )}

      {/* PDF / save reminder */}
      <div className="rounded-xl p-5 border flex items-start gap-3 no-print" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
        <FileText size={18} className="flex-shrink-0 mt-0.5" style={{ color: "var(--accent)" }} aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold" style={{ color: "var(--text)" }}>Save this report</p>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Use the Print or save PDF button in the action bar to save the full plan: roadmap, calculations, benchmarks, and scripts. Print expands every section automatically.
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Subcomponents ───

function ReportNav() {
  return (
    <div className="rounded-2xl border p-5 sm:p-6 no-print" style={{ background: "var(--bg-card)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}>
      <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: "var(--text-muted)" }}>What's in this report</p>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {SECTIONS.map(({ id, label, icon: Icon }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className="flex items-center gap-2.5 text-sm py-2 px-3 rounded-lg transition-colors hover:bg-gray-50/60"
              style={{ color: "var(--text)" }}
            >
              <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "var(--accent-light)", color: "var(--accent)" }} aria-hidden="true">
                <Icon size={13} />
              </span>
              <span className="font-medium flex-1 min-w-0">{label}</span>
              <ArrowRight size={13} style={{ color: "var(--text-muted)" }} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StickySectionNav() {
  // Highlights whichever section is currently in view. Only renders on screens
  // with vertical room - hidden on mobile to avoid covering content.
  const [activeId, setActiveId] = useState<string>(SECTIONS[0].id);
  const [shouldShow, setShouldShow] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onScroll = () => {
      // Show after user has scrolled past the report-contents card.
      setShouldShow(window.scrollY > 600);
      // Find the section closest to the top of the viewport.
      let current: string = SECTIONS[0].id;
      for (const { id } of SECTIONS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top - 96 <= 0) current = id;
      }
      setActiveId(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          className="fixed top-3 left-1/2 -translate-x-1/2 z-40 no-print hidden sm:block"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
        >
          <nav
            aria-label="Report sections"
            className="flex items-center gap-1 rounded-full px-2 py-1.5"
            style={{
              background: "rgba(255, 255, 255, 0.92)",
              backdropFilter: "blur(12px)",
              border: "1px solid var(--border)",
              boxShadow: "var(--shadow-md)",
            }}
          >
            {SECTIONS.map(({ id, label, icon: Icon }) => {
              const active = activeId === id;
              return (
                <a
                  key={id}
                  href={`#${id}`}
                  className="flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full transition-colors"
                  style={{
                    background: active ? "var(--accent)" : "transparent",
                    color: active ? "#ffffff" : "var(--text-secondary)",
                  }}
                >
                  <Icon size={12} aria-hidden="true" />
                  <span>{label}</span>
                </a>
              );
            })}
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Section({ id, icon: Icon, title, subtitle, children }: {
  id: string;
  icon: React.ComponentType<{ size?: number; style?: React.CSSProperties; "aria-hidden"?: boolean }>;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="rounded-2xl border p-6 sm:p-7 scroll-mt-20" style={{ background: "var(--bg-card)", borderColor: "var(--border)", boxShadow: "var(--shadow-md)" }}>
      <div className="mb-5">
        <div className="flex items-center gap-2 mb-2">
          <Icon size={18} style={{ color: "var(--accent)" }} aria-hidden={true} />
          <h3 className="heading-serif text-xl sm:text-2xl" style={{ color: "var(--text)" }}>{title}</h3>
        </div>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>{subtitle}</p>
      </div>
      <div className="space-y-2.5">{children}</div>
    </section>
  );
}

function Collapsible({ title, headerRight, defaultOpen = false, children }: {
  title: string;
  headerRight?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  // beforeprint expands every Collapsible so the printout includes everything,
  // not just whatever the user happened to have open at print time.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onBeforePrint = () => setOpen(true);
    window.addEventListener("beforeprint", onBeforePrint);
    return () => window.removeEventListener("beforeprint", onBeforePrint);
  }, []);
  return (
    <div className="rounded-xl border overflow-hidden category-card" style={{ background: "var(--bg-subtle)", borderColor: "var(--border)" }}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full text-left px-4 sm:px-5 py-3.5 flex items-center gap-3 transition-colors hover:bg-gray-50/40"
      >
        <span className="text-sm font-bold flex-1 min-w-0" style={{ color: "var(--text)" }}>{title}</span>
        {headerRight}
        {open ? <ChevronUp size={16} style={{ color: "var(--text-muted)" }} aria-hidden="true" /> : <ChevronDown size={16} style={{ color: "var(--text-muted)" }} aria-hidden="true" />}
      </button>
      {/* Use motion.div with height animation. Content stays in DOM regardless of
          open state so print captures everything; aria-hidden + height:0 hide it visually. */}
      <motion.div
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: 0.22 }}
        aria-hidden={!open}
        style={{ overflow: "hidden" }}
      >
        <div className="px-4 sm:px-5 pb-4 border-t" style={{ borderColor: "var(--border)" }}>
          {children}
        </div>
      </motion.div>
    </div>
  );
}
