"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight, Lock, Clock, Eye, ChevronDown, Minus, Plus,
  TrendingUp, TrendingDown, Sparkles, BarChart3, Shield, Heart,
  Briefcase, Home, FileCheck, AlertTriangle, Sprout, Info, Share2,
  CheckCircle, XCircle, MinusCircle, Loader2, Printer, Copy, Check, RotateCcw,
} from "lucide-react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
} from "recharts";
import {
  questions, heroQuestion, midFlowInsights, categories,
  incomeRanges, savingsRanges, livingOptions, relationshipOptions, dependentOptions,
} from "./data/questions";
import {
  calculateScore, getScoreLabel, getScoreColor, getAgeBracket,
} from "./data/scoring";
import { getInsight } from "./data/insights";
import { getActionPlan } from "./data/actionPlans";
import ShareCard from "./components/ShareCard";
import PremiumPlan from "./components/PremiumPlan";
import PaywallCard from "./components/PaywallCard";
import ReportArtifact from "./components/ReportArtifact";
import { loadState, saveState, clearState } from "./lib/persistence";
import { decodeShare, encodeShare, buildShareUrl } from "./lib/share";
import { getProfileInsights } from "./lib/profileInsights";
import { isUnlocked, setUnlocked, markJustUnlocked, consumeJustUnlocked } from "./lib/entitlement";
import type { ScoreResult, CategoryScore } from "./data/scoring";

// ─── ICONS BY CATEGORY ───
const catIcons: Record<string, React.ReactNode> = {
  financial: <BarChart3 size={18} />, career: <Briefcase size={18} />,
  digital: <Shield size={18} />, legal: <FileCheck size={18} />,
  health: <Heart size={18} />, preparedness: <AlertTriangle size={18} />,
  housing: <Home size={18} />, growth: <Sprout size={18} />,
};

// ─── SCREEN TYPES ───
type Screen = "landing" | "context" | "assessment" | "calculating" | "results";

// ═══════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════

export default function App() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [age, setAge] = useState(25);
  const [income, setIncome] = useState("");
  const [savings, setSavings] = useState("");
  const [living, setLiving] = useState("");
  const [relationship, setRelationship] = useState("");
  const [dependents, setDependents] = useState("");
  const [ctxStep, setCtxStep] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<ScoreResult | null>(null);
  const [heroAnswered, setHeroAnswered] = useState(false);
  const [heroAnswer, setHeroAnswer] = useState<number | null>(null);
  const [heroInsight, setHeroInsight] = useState<number | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [resumePromptVisible, setResumePromptVisible] = useState(false);
  const [pendingResume, setPendingResume] = useState<ReturnType<typeof loadState> | null>(null);

  const go = useCallback((s: Screen) => { setScreen(s); window.scrollTo(0, 0); }, []);

  // Hydrate from URL hash (shared link) or localStorage (in-progress resume).
  // Hash always wins. If a saved run exists, prompt the user to resume vs. start over.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash;
    if (hash && hash.length > 3) {
      const shared = decodeShare(hash);
      if (shared) {
        setAge(shared.age);
        setIncome(shared.income || "");
        setSavings(shared.savings || "");
        setDependents(shared.dependents || "");
        setAnswers(shared.answers);
        setResult(calculateScore(shared.answers, shared.age));
        setScreen("results");
        setHydrated(true);

        // If we just returned from Stripe Checkout, verify the session and unlock.
        const params = new URLSearchParams(window.location.search);
        const sessionId = params.get("session_id");
        if (sessionId) {
          const runIdForVerify = encodeShare({
            age: shared.age,
            income: shared.income || "",
            savings: shared.savings || "",
            dependents: shared.dependents || "",
            answers: shared.answers,
          }).slice(0, 32);
          fetch(`/api/checkout/verify?session_id=${encodeURIComponent(sessionId)}`)
            .then((r) => r.json())
            .then((data) => {
              if (data?.ok && data?.runId === runIdForVerify) {
                setUnlocked(runIdForVerify, "stripe", sessionId);
                markJustUnlocked(runIdForVerify);
                // Force re-read from localStorage so the gate flips.
                window.dispatchEvent(new Event("lifescore:unlock-changed"));
                // Strip session_id from URL but keep the result hash.
                const cleanUrl = `${window.location.pathname}${window.location.hash}`;
                window.history.replaceState(null, "", cleanUrl);
              }
            })
            .catch(() => { /* leave gate intact on error */ });
        }
        return;
      }
    }
    const saved = loadState();
    if (saved && saved.screen !== "landing" && saved.screen !== "results") {
      setPendingResume(saved);
      setResumePromptVisible(true);
    }
    setHydrated(true);
  }, []);

  // Persist on changes once hydrated, but only meaningful in-progress state.
  useEffect(() => {
    if (!hydrated) return;
    if (screen === "landing" && !heroAnswered) return; // nothing to save yet
    if (screen === "results") return; // results live in URL hash, not storage
    saveState({
      age, income, savings, living, relationship, dependents,
      ctxStep, qIdx, answers, heroAnswered, heroAnswer, heroInsight, screen,
    });
  }, [hydrated, screen, age, income, savings, living, relationship, dependents,
      ctxStep, qIdx, answers, heroAnswered, heroAnswer, heroInsight]);

  function resumeSaved() {
    if (!pendingResume) return;
    setAge(pendingResume.age);
    setIncome(pendingResume.income);
    setSavings(pendingResume.savings);
    setLiving(pendingResume.living);
    setRelationship(pendingResume.relationship);
    setDependents(pendingResume.dependents);
    setCtxStep(pendingResume.ctxStep);
    setQIdx(pendingResume.qIdx);
    setAnswers(pendingResume.answers);
    setHeroAnswered(pendingResume.heroAnswered);
    setHeroAnswer(pendingResume.heroAnswer);
    setHeroInsight(pendingResume.heroInsight);
    setScreen(pendingResume.screen as Screen);
    setResumePromptVisible(false);
    setPendingResume(null);
    window.scrollTo(0, 0);
  }

  function dismissResume() {
    clearState();
    setResumePromptVisible(false);
    setPendingResume(null);
  }

  function onHeroAnswer(score: number, insightPercent?: number) {
    setHeroAnswer(score);
    setHeroInsight(insightPercent ?? null);
    setHeroAnswered(true);
    // Save this answer for the assessment
    setAnswers((prev) => ({ ...prev, [heroQuestion.id]: score }));
  }

  function onAnswer(questionId: string, score: number) {
    const next = { ...answers, [questionId]: score };
    setAnswers(next);
    if (qIdx < questions.length - 1) {
      setTimeout(() => setQIdx(qIdx + 1), 180);
    } else {
      go("calculating");
      setTimeout(() => {
        setResult(calculateScore(next, age));
        clearState(); // run is complete, in-progress state no longer relevant
        // Reflect the result in the URL so refresh and sharing work.
        if (typeof window !== "undefined") {
          const url = buildShareUrl({ age, income, savings, dependents, answers: next });
          window.history.replaceState(null, "", url);
        }
        go("results");
      }, 1600);
    }
  }

  function restart() {
    clearState();
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", window.location.pathname);
    }
    setScreen("landing"); setCtxStep(0); setQIdx(0);
    setAnswers({}); setResult(null);
    setHeroAnswered(false); setHeroAnswer(null); setHeroInsight(null);
  }

  // Skip Q1 in the assessment flow since it was answered on the landing page
  function startAssessment() {
    setQIdx(heroAnswered ? 1 : 0);
    go("assessment");
  }

  return (
    <>
      <AnimatePresence>
        {resumePromptVisible && pendingResume && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center px-4 sm:px-6"
            style={{ background: "rgba(26, 26, 46, 0.55)", backdropFilter: "blur(6px)" }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            role="dialog" aria-modal="true" aria-labelledby="resume-title"
          >
            <motion.div
              className="rounded-2xl w-full max-w-md p-6 sm:p-7"
              style={{ background: "var(--bg-card)", boxShadow: "var(--shadow-xl)" }}
              initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <h2 id="resume-title" className="heading-serif text-2xl mb-2" style={{ color: "var(--text)" }}>Pick up where you left off?</h2>
              <p className="text-sm mb-5" style={{ color: "var(--text-secondary)" }}>
                You started this assessment recently. Want to continue from question {Math.max(1, pendingResume.qIdx + 1)} or start fresh?
              </p>
              <div className="flex flex-col-reverse sm:flex-row gap-2">
                <button
                  onClick={dismissResume}
                  className="flex-1 py-3 rounded-xl border text-sm font-medium transition-colors hover:bg-gray-50"
                  style={{ borderColor: "var(--border)", color: "var(--text-secondary)" }}
                >
                  Start over
                </button>
                <button
                  onClick={resumeSaved}
                  className="flex-1 py-3 rounded-xl text-sm font-semibold text-white transition-all hover:scale-[1.01]"
                  style={{ background: "var(--accent)" }}
                  autoFocus
                >
                  Continue
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {screen === "landing" && (
        <LandingPage
          heroAnswered={heroAnswered}
          heroInsight={heroInsight}
          heroSelectedScore={heroAnswer}
          onHeroAnswer={onHeroAnswer}
          onStart={() => go("context")}
        />
      )}
      {screen === "context" && (
        <ContextFlow
          step={ctxStep} setStep={setCtxStep}
          age={age} setAge={setAge} income={income} setIncome={setIncome}
          savings={savings} setSavings={setSavings}
          living={living} setLiving={setLiving}
          relationship={relationship} setRelationship={setRelationship}
          dependents={dependents} setDependents={setDependents}
          onComplete={startAssessment}
        />
      )}
      {screen === "assessment" && (
        <AssessmentFlow
          questions={questions}
          currentIdx={qIdx}
          answers={answers}
          onAnswer={onAnswer}
          onBack={() => { if (qIdx > 0) setQIdx(qIdx - 1); }}
        />
      )}
      {screen === "calculating" && <CalculatingScreen />}
      {screen === "results" && result && (
        <ResultsReport result={result} age={age} income={income} savings={savings} dependents={dependents} answers={answers} onRestart={restart} />
      )}
    </>
  );
}

// ═══════════════════════════════════════════════════════
// LANDING PAGE
// ═══════════════════════════════════════════════════════

function LandingPage({
  heroAnswered, heroInsight, heroSelectedScore, onHeroAnswer, onStart,
}: {
  heroAnswered: boolean;
  heroInsight: number | null;
  heroSelectedScore: number | null;
  onHeroAnswer: (score: number, insightPercent?: number) => void;
  onStart: () => void;
}) {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4" style={{ background: "rgba(250,248,245,0.9)", backdropFilter: "blur(12px)", borderBottom: "1px solid var(--border)" }}>
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <span className="text-lg font-bold tracking-tight" style={{ color: "var(--text)" }}>
            Life<span style={{ color: "var(--accent)" }}>Score</span>
          </span>
          <button onClick={onStart} className="text-sm font-semibold px-5 py-2 rounded-lg text-white" style={{ background: "var(--accent)" }}>
            Take the Assessment
          </button>
        </div>
      </nav>

      {/* Hero: Split layout -- info left, question right */}
      <section className="hero-warm pt-24 sm:pt-28 pb-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row items-start gap-10 lg:gap-16">

            {/* Left: What this is */}
            <motion.div className="flex-1 lg:pt-6" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <div className="mb-5" />
              <h1 className="heading-serif text-3xl sm:text-4xl lg:text-[2.85rem] mb-5" style={{ color: "var(--text)" }}>
                Know where you stand compared to everyone your age
              </h1>
              <p className="text-base leading-relaxed mb-6" style={{ color: "var(--text-secondary)" }}>
                This 3-minute assessment scores you across money, career, security, and more, then shows you where you're ahead and where you have gaps.
              </p>

              {!heroAnswered && (
                <>
                  <div className="flex items-center gap-4 text-xs mb-6" style={{ color: "var(--text-muted)" }}>
                    <span className="flex items-center gap-1.5"><Lock size={13} /> No signup</span>
                    <span className="flex items-center gap-1.5"><Clock size={13} /> 3 minutes</span>
                    <span className="flex items-center gap-1.5"><Eye size={13} /> Instant report</span>
                  </div>
                  <div className="hidden lg:flex gap-4 mt-2">
                    <div className="flex-1 rounded-xl p-4 border" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
                      <div className="text-2xl font-black mb-1" style={{ color: "var(--accent)" }}>37%</div>
                      <p className="text-xs" style={{ color: "var(--text-secondary)" }}>can't cover a $400 emergency</p>
                    </div>
                    <div className="flex-1 rounded-xl p-4 border" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
                      <div className="text-2xl font-black mb-1" style={{ color: "var(--accent)" }}>73%</div>
                      <p className="text-xs" style={{ color: "var(--text-secondary)" }}>reuse the same passwords everywhere</p>
                    </div>
                  </div>
                </>
              )}

              {/* Post-answer CTA (shows after hero question is answered) */}
              <AnimatePresence>
                {heroAnswered && (
                  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                    {heroInsight && (
                      <p className="text-sm mb-4" style={{ color: "var(--text-secondary)" }}>
                        <span className="font-semibold" style={{ color: "var(--accent)" }}>{heroInsight}% of adults</span> gave the same answer. See how you compare across all 8 areas.
                      </p>
                    )}
                    <button onClick={onStart} className="inline-flex items-center gap-2 text-white font-semibold py-4 px-8 rounded-xl text-base transition-all hover:scale-[1.02] active:scale-[0.98]" style={{ background: "var(--accent)", boxShadow: "0 4px 14px rgba(67,56,202,0.25)" }}>
                      Continue Your Assessment <ArrowRight size={18} />
                    </button>
                    <div className="flex items-center gap-5 mt-3 text-xs" style={{ color: "var(--text-muted)" }}>
                      <span className="flex items-center gap-1.5"><Lock size={12} /> No signup</span>
                      <span className="flex items-center gap-1.5"><Clock size={12} /> 3 minutes</span>
                      <span className="flex items-center gap-1.5"><Eye size={12} /> Instant report</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Right: The interactive question */}
            <motion.div className="flex-1 w-full lg:max-w-lg" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.15 }}>
              <div className="rounded-2xl p-6 sm:p-7 relative overflow-hidden" style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow-xl)" }}>
                <div className="absolute top-0 left-0 right-0 h-1" style={{ background: "linear-gradient(90deg, #4338ca, #7c3aed, #d97706)" }} />
                <p className="text-xs font-medium uppercase tracking-wider mb-4" style={{ color: "var(--text-muted)" }}>
                  Question 1 of 20
                </p>
                <p className="text-lg font-semibold mb-5 leading-snug" style={{ color: "var(--text)" }}>
                  {heroQuestion.text}
                </p>
                <div className="space-y-2.5" role="radiogroup" aria-label="Answer the opening question">
                  {heroQuestion.answers.map((a, i) => (
                    <button
                      key={i}
                      onClick={() => onHeroAnswer(a.score, a.insightPercent)}
                      disabled={heroAnswered}
                      role="radio"
                      aria-checked={heroAnswered && heroSelectedScore === a.score}
                      className="w-full text-left py-3.5 px-5 rounded-xl border transition-all text-sm font-medium"
                      style={{
                        background: heroAnswered && heroSelectedScore === a.score ? "var(--accent-light)" : "var(--bg)",
                        borderColor: heroAnswered && heroSelectedScore === a.score ? "var(--accent)" : "var(--border)",
                        color: "var(--text)",
                        cursor: heroAnswered ? "default" : "pointer",
                        opacity: heroAnswered && heroSelectedScore !== a.score ? 0.5 : 1,
                      }}
                    >
                      {a.text}
                    </button>
                  ))}
                </div>
                {!heroAnswered && (
                  <p className="text-[11px] text-center mt-4" style={{ color: "var(--text-muted)" }}>
                    Your answer is anonymous and shapes your report.
                  </p>
                )}
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* Below the fold: what you get */}
      <section className="px-6 py-16" style={{ background: "var(--bg-card)", borderTop: "1px solid var(--border)" }}>
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="heading-serif text-2xl sm:text-3xl mb-3" style={{ color: "var(--text)" }}>
              Here's what you walk away with
            </h2>
            <p className="text-sm max-w-md mx-auto" style={{ color: "var(--text-secondary)" }}>
              Real numbers, compared to real people your age, with specific next steps you can act on today.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-6">
            {[
              {
                icon: <BarChart3 size={22} />,
                title: "Your score vs others your age",
                desc: "See exactly where you stand across money, career, security, health, legal readiness, and more. Compared to real benchmark data.",
                color: "#059669", bg: "#ecfdf5",
              },
              {
                icon: <AlertTriangle size={22} />,
                title: "Blind spots you didn't know about",
                desc: "Most people have 2-3 areas where they're significantly behind without realizing it. This finds them before they become problems.",
                color: "#d97706", bg: "#fffbeb",
              },
              {
                icon: <CheckCircle size={22} />,
                title: "Exactly what to do first",
                desc: "Prioritized action steps specific to your gaps, your age, and your situation. Not generic tips. Things you can start today.",
                color: "#4338ca", bg: "#eef2ff",
              },
            ].map((item) => (
              <div key={item.title} className="rounded-xl p-6 border card-hover" style={{ background: "var(--bg)", borderColor: "var(--border)" }}>
                <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-4" style={{ background: item.bg, color: item.color }}>
                  {item.icon}
                </div>
                <h3 className="text-base font-bold mb-2" style={{ color: "var(--text)" }}>{item.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The 8 areas */}
      <section className="px-6 py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="heading-serif text-2xl sm:text-3xl mb-3" style={{ color: "var(--text)" }}>
              We look at the stuff nobody talks about
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {categories.map((cat) => (
              <div key={cat.id} className="rounded-xl p-4 border text-center card-hover" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center mx-auto mb-2" style={{ color: cat.color }}>
                  {catIcons[cat.id]}
                </div>
                <div className="text-sm font-semibold" style={{ color: "var(--text)" }}>{cat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust - institutional sources */}
      <section className="px-6 py-10" style={{ borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)" }}>
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-[11px] uppercase tracking-widest mb-5" style={{ color: "var(--text-muted)", letterSpacing: "0.15em" }}>
            Benchmarks based on data from
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
            {["Federal Reserve", "Pew Research Center", "Gallup", "CDC", "CFPB"].map((name, i) => (
              <span key={name} className="text-sm font-semibold tracking-tight" style={{ color: "var(--text-secondary)", opacity: 0.7 }}>
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-6 py-16">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="heading-serif text-2xl sm:text-3xl mb-4" style={{ color: "var(--text)" }}>
            You probably have at least one gap you don't know about yet.
          </h2>
          <p className="text-base mb-8" style={{ color: "var(--text-secondary)" }}>
            Takes 3 minutes. You'll know exactly where you stand and what to do about it.
          </p>
          <button onClick={onStart} className="inline-flex items-center gap-2 text-white font-semibold py-4 px-10 rounded-xl text-lg transition-all hover:scale-[1.02]" style={{ background: "var(--accent)", boxShadow: "0 4px 14px rgba(67,56,202,0.25)" }}>
            Take the Free Assessment <ArrowRight size={20} />
          </button>
          <p className="text-xs mt-4" style={{ color: "var(--text-muted)" }}>
            No signup. No email. Your data stays on your device.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-6 border-t" style={{ borderColor: "var(--border)" }}>
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
          <span className="text-sm font-bold">Life<span style={{ color: "var(--accent)" }}>Score</span></span>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>Not financial, legal, or medical advice.</p>
        </div>
      </footer>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// CONTEXT FLOW
// ═══════════════════════════════════════════════════════

function ContextFlow({
  step, setStep, age, setAge, income, setIncome, savings, setSavings,
  living, setLiving, relationship, setRelationship, dependents, setDependents, onComplete,
}: {
  step: number; setStep: (n: number) => void;
  age: number; setAge: (n: number) => void;
  income: string; setIncome: (s: string) => void;
  savings: string; setSavings: (s: string) => void;
  living: string; setLiving: (s: string) => void;
  relationship: string; setRelationship: (s: string) => void;
  dependents: string; setDependents: (s: string) => void;
  onComplete: () => void;
}) {
  const totalSteps = 6;
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-16">
      <div className="max-w-md w-full">
        {/* Progress dots */}
        <div className="flex gap-1.5 mb-4">
          {Array.from({ length: totalSteps }, (_, s) => (
            <div key={s} className="h-1.5 flex-1 rounded-full transition-all duration-300" style={{ background: s <= step ? "var(--accent)" : "var(--border)" }} />
          ))}
        </div>

        {/* Back button */}
        {step > 0 && (
          <button onClick={() => setStep(step - 1)} className="text-sm font-medium mb-4 flex items-center gap-1 transition-colors hover:opacity-70" style={{ color: "var(--text-muted)" }}>
            <ChevronDown size={14} className="rotate-90" /> Back
          </button>
        )}

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
            {step === 0 && (
              <div>
                <p className="text-sm mb-2" style={{ color: "var(--text-muted)" }}>A few details to personalize your report</p>
                <h2 className="heading-serif text-2xl mb-8" style={{ color: "var(--text)" }}>How old are you?</h2>
                <div className="flex items-center gap-6 mb-8">
                  <button onClick={() => setAge(Math.max(16, age - 1))} className="w-12 h-12 rounded-full border flex items-center justify-center transition-all hover:border-indigo-400 active:scale-95" style={{ borderColor: "var(--border)" }}>
                    <Minus size={18} style={{ color: "var(--text-secondary)" }} />
                  </button>
                  <div className="text-6xl font-extrabold tabular-nums flex-1 text-center" style={{ color: "var(--text)" }}>{age}</div>
                  <button onClick={() => setAge(Math.min(80, age + 1))} className="w-12 h-12 rounded-full border flex items-center justify-center transition-all hover:border-indigo-400 active:scale-95" style={{ borderColor: "var(--border)" }}>
                    <Plus size={18} style={{ color: "var(--text-secondary)" }} />
                  </button>
                </div>
                <button onClick={() => setStep(1)} className="w-full text-white font-semibold py-4 rounded-xl transition-all hover:scale-[1.01]" style={{ background: "var(--accent)" }}>Continue</button>
              </div>
            )}
            {step === 1 && <OptStep label="This calibrates your financial benchmarks" title="Approximate annual income?" options={incomeRanges} selected={income} onSelect={(v) => { setIncome(v); setStep(2); }} />}
            {step === 2 && <OptStep label="No judgment. Just context for your report." title="Total savings right now?" options={savingsRanges} selected={savings} onSelect={(v) => { setSavings(v); setStep(3); }} />}
            {step === 3 && <OptStep title="Current living situation?" options={livingOptions} selected={living} onSelect={(v) => { setLiving(v); setStep(4); }} />}
            {step === 4 && <OptStep title="Relationship status?" options={relationshipOptions} selected={relationship} onSelect={(v) => { setRelationship(v); setStep(5); }} />}
            {step === 5 && <OptStep label="This significantly affects your legal and financial recommendations." title="Do you have dependents?" options={dependentOptions} selected={dependents} onSelect={(v) => { setDependents(v); onComplete(); }} />}
          </motion.div>
        </AnimatePresence>

        <p className="text-xs text-center mt-8 flex items-center justify-center gap-1.5" style={{ color: "var(--text-muted)" }}>
          <Lock size={12} /> Your information stays on this device.
        </p>
      </div>
    </div>
  );
}

function OptStep({ label, title, options, selected, onSelect }: {
  label?: string; title: string; options: string[]; selected: string; onSelect: (v: string) => void;
}) {
  return (
    <div>
      {label && <p className="text-sm mb-2" style={{ color: "var(--text-muted)" }}>{label}</p>}
      <h2 className="heading-serif text-2xl mb-6" style={{ color: "var(--text)" }}>{title}</h2>
      <div className="space-y-2" role="radiogroup" aria-label={title}>
        {options.map((opt) => (
          <button key={opt} onClick={() => onSelect(opt)}
            role="radio"
            aria-checked={selected === opt}
            className="w-full text-left py-3.5 px-5 rounded-xl border transition-all text-sm font-medium hover:border-indigo-400 active:scale-[0.99]"
            style={{
              background: selected === opt ? "var(--accent-light)" : "var(--bg-card)",
              borderColor: selected === opt ? "var(--accent)" : "var(--border)",
              color: "var(--text)",
            }}>
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// ASSESSMENT FLOW
// ═══════════════════════════════════════════════════════

function AssessmentFlow({ questions: qs, currentIdx, answers, onAnswer, onBack }: {
  questions: typeof questions; currentIdx: number;
  answers: Record<string, number>;
  onAnswer: (id: string, score: number) => void;
  onBack?: () => void;
}) {
  const q = qs[currentIdx];
  const progress = ((currentIdx + 1) / qs.length) * 100;
  const catLabel = categories.find((c) => c.id === q.category)?.label ?? "";
  const icon = catIcons[q.category];
  const [selected, setSelected] = useState<number | null>(null);

  // Reset selection when question changes
  useEffect(() => {
    setSelected(answers[q.id] ?? null);
  }, [currentIdx]);

  // Mid-flow insight: shown inline above the question. Dismissible; auto-clears when user advances.
  const currentInsight = useMemo(
    () => midFlowInsights.find((i) => i.afterQuestion === currentIdx) ?? null,
    [currentIdx]
  );
  const [insightDismissed, setInsightDismissed] = useState(false);
  useEffect(() => { setInsightDismissed(false); }, [currentIdx]);
  const showInsight = !!currentInsight && !insightDismissed;

  return (
    <div className="min-h-screen flex flex-col px-6 py-8">
      {/* Progress */}
      <div className="max-w-lg mx-auto w-full mb-4">
        <div className="flex justify-between items-center text-xs mb-2" style={{ color: "var(--text-muted)" }}>
          <span className="flex items-center gap-1.5 font-medium" style={{ color: categories.find(c => c.id === q.category)?.color }}>
            {icon} {catLabel}
          </span>
          <span>{currentIdx + 1} / {qs.length}</span>
        </div>
        <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: "var(--border)" }}>
          <motion.div className="h-full rounded-full" style={{ background: "var(--accent)" }}
            animate={{ width: `${progress}%` }} transition={{ duration: 0.3 }} />
        </div>
      </div>

      {/* Mid-flow insight banner: stays visible until dismissed or question changes */}
      <AnimatePresence>
        {showInsight && currentInsight && (
          <motion.div
            className="max-w-lg mx-auto w-full mb-3 rounded-xl p-3 flex items-start gap-2.5 border"
            style={{ background: "var(--accent-light)", borderColor: "var(--accent)" }}
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            role="status"
          >
            <Sparkles size={16} className="mt-0.5 flex-shrink-0" style={{ color: "var(--accent)" }} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold leading-tight" style={{ color: "var(--text)" }}>{currentInsight.text}</p>
              <p className="text-xs mt-0.5 leading-snug" style={{ color: "var(--text-secondary)" }}>{currentInsight.subtext}</p>
            </div>
            <button
              onClick={() => setInsightDismissed(true)}
              aria-label="Dismiss insight"
              className="text-xs font-medium opacity-60 hover:opacity-100 transition-opacity flex-shrink-0"
              style={{ color: "var(--accent)" }}
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div key={q.id} className="flex-1 flex flex-col items-center justify-center max-w-lg mx-auto w-full"
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.2 }}>

          <h2 className="text-lg sm:text-xl font-bold text-center mb-2 leading-snug" style={{ color: "var(--text)" }}>
            {q.text}
          </h2>
          {q.whyWeAsk && (
            <p className="text-xs text-center mb-6 max-w-sm" style={{ color: "var(--text-muted)" }}>
              {q.whyWeAsk}
            </p>
          )}
          {!q.whyWeAsk && <div className="mb-6" />}

          <div className="w-full space-y-2.5" role="radiogroup" aria-label="Choose an answer">
            {q.answers.map((a, i) => (
              <motion.button key={i} onClick={() => setSelected(a.score)}
                role="radio"
                aria-checked={selected === a.score}
                className="w-full text-left py-4 px-5 rounded-xl border transition-all text-sm font-medium active:scale-[0.98]"
                style={{
                  background: selected === a.score ? "var(--accent-light)" : "var(--bg-card)",
                  borderColor: selected === a.score ? "var(--accent)" : "var(--border)",
                  color: "var(--text)",
                  boxShadow: selected === a.score ? "0 0 0 3px rgba(67,56,202,0.1)" : "none",
                }}
                whileHover={{ scale: 1.008 }} whileTap={{ scale: 0.985 }}>
                {a.text}
              </motion.button>
            ))}
          </div>

          {/* Back + Submit */}
          <div className="w-full flex items-center gap-3 mt-6">
            {currentIdx > 0 && onBack && (
              <button onClick={onBack} className="py-3 px-5 rounded-xl border text-sm font-medium transition-all hover:bg-gray-50" style={{ borderColor: "var(--border)", color: "var(--text-secondary)" }}>
                Back
              </button>
            )}
            <button
              onClick={() => { if (selected !== null) onAnswer(q.id, selected); }}
              disabled={selected === null}
              className="flex-1 py-3.5 rounded-xl text-sm font-semibold transition-all text-white disabled:opacity-40 disabled:cursor-not-allowed hover:scale-[1.01] active:scale-[0.99]"
              style={{ background: "var(--accent)" }}
            >
              {currentIdx === qs.length - 1 ? "See My Results" : "Next"}
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// CALCULATING SCREEN (operational transparency)
// ═══════════════════════════════════════════════════════

function CalculatingScreen() {
  const [step, setStep] = useState(0);
  const steps = [
    "Scoring your answers",
    "Comparing to peers your age",
    "Building your report",
  ];

  useEffect(() => {
    const t1 = setTimeout(() => setStep(1), 500);
    const t2 = setTimeout(() => setStep(2), 1000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center px-6" role="status" aria-live="polite">
      <div className="text-center max-w-xs">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          className="inline-block mb-6"
        >
          <Loader2 size={32} style={{ color: "var(--accent)" }} aria-hidden="true" />
        </motion.div>
        <div className="space-y-2 text-left inline-block">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-2.5 text-sm transition-opacity"
              style={{ opacity: i <= step ? 1 : 0.35, color: "var(--text-secondary)" }}>
              {i < step ? (
                <CheckCircle size={16} style={{ color: "var(--green)" }} aria-hidden="true" />
              ) : i === step ? (
                <motion.span animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }} className="inline-flex">
                  <Loader2 size={16} style={{ color: "var(--accent)" }} aria-hidden="true" />
                </motion.span>
              ) : (
                <div className="w-4 h-4 rounded-full border" style={{ borderColor: "var(--border)" }} aria-hidden="true" />
              )}
              <span style={{ color: i <= step ? "var(--text)" : "var(--text-muted)" }}>{s}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// RESULTS REPORT
// ═══════════════════════════════════════════════════════

function ResultsReport({ result, age, income, savings, dependents, answers, onRestart }: { result: ScoreResult; age: number; income: string; savings: string; dependents: string; answers: Record<string, number>; onRestart: () => void }) {
  const scoreColor = getScoreColor(result.overall);
  const scoreLabel = getScoreLabel(result.overall);
  const diff = result.overall - result.peerOverall;
  const [expandedCats, setExpandedCats] = useState<Set<string>>(new Set());
  const [shareCopied, setShareCopied] = useState(false);
  const [showAllPlans, setShowAllPlans] = useState(false);

  // Run identifier: stable per (age, income, savings, dependents, answers).
  // Drives both the share link and the entitlement / checklist storage keys.
  const runId = useMemo(
    () => encodeShare({ age, income, savings, dependents, answers }).slice(0, 32),
    [age, income, savings, dependents, answers]
  );
  const [unlocked, setUnlockedState] = useState(false);
  const [justUnlocked, setJustUnlocked] = useState(false);
  useEffect(() => {
    setUnlockedState(isUnlocked(runId));
    setJustUnlocked(consumeJustUnlocked(runId));
    // App can fire this after verifying a Stripe session_id on mount.
    const handler = () => {
      setUnlockedState(isUnlocked(runId));
      setJustUnlocked(consumeJustUnlocked(runId));
    };
    if (typeof window !== "undefined") window.addEventListener("lifescore:unlock-changed", handler);
    return () => {
      if (typeof window !== "undefined") window.removeEventListener("lifescore:unlock-changed", handler);
    };
  }, [runId]);

  async function handleUnlock() {
    // Try Stripe first; fall back to dev unlock if not configured server-side.
    try {
      const encoded = encodeShare({ age, income, savings, dependents, answers });
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ runId, encodedShare: encoded }),
      });
      const data = await res.json();
      if (data.mode === "stripe" && data.url) {
        window.location.href = data.url;
        return;
      }
      // mode === "dev" or stripe not configured: dev unlock locally.
    } catch {
      // Network or parse error: still allow dev unlock so localhost flow keeps working.
    }
    setUnlocked(runId, "dev");
    setUnlockedState(true);
    if (typeof window !== "undefined") {
      requestAnimationFrame(() => {
        document.getElementById("premium-anchor")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  function toggleCat(id: string) {
    setExpandedCats((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }
  function expandAllCats() {
    setExpandedCats(new Set(result.categories.map((c) => c.id)));
  }
  function collapseAllCats() {
    setExpandedCats(new Set());
  }
  const allExpanded = expandedCats.size === result.categories.length;

  const profileInsights = useMemo(
    () => getProfileInsights(result, age, savings, dependents).slice(0, 2),
    [result, age, savings, dependents]
  );

  const radarData = result.categories.map((c) => ({
    subject: c.name,
    you: c.score,
    peers: c.peerAvg,
  }));

  async function shareResults() {
    const url = buildShareUrl({ age, income, savings, dependents, answers });
    const shareText = `My LifeScore is ${result.overall}/100 (${result.archetype}). See where you stand:`;
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: `LifeScore: ${result.overall}/100`, text: shareText, url });
        return;
      }
    } catch {
      // user cancelled — treat as a no-op rather than fall through to clipboard
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 1800);
    } catch {}
  }

  function copyLink() {
    const url = buildShareUrl({ age, income, savings, dependents, answers });
    navigator.clipboard.writeText(url).then(() => {
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 1800);
    }).catch(() => {});
  }

  function printReport() {
    if (typeof window === "undefined") return;
    // Open the dedicated /report route in a new tab. It's a print-optimized
    // layout (cover page, real page breaks, every section expanded) and auto-
    // fires the print dialog when ?print=1 is present.
    const encoded = encodeShare({ age, income, savings, dependents, answers });
    window.open(`/report?print=1#r=${encoded}`, "_blank", "noopener");
  }

  function openShareImage() {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    params.set("r", encodeShare({ age, income, savings, dependents, answers }));
    window.open(`/api/share-image?${params.toString()}`, "_blank", "noopener");
  }

  return (
    <div className="min-h-screen px-6 py-10" style={{ background: "var(--bg)" }}>
      <div className="max-w-2xl mx-auto">

        {/* Report header */}
        <div className="flex items-center justify-between mb-6">
          <span className="text-lg font-bold">Life<span style={{ color: "var(--accent)" }}>Score</span></span>
          <span className="text-xs font-medium px-3 py-1 rounded-full" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>Your Report</span>
        </div>

        {/* Archetype reveal */}
        <motion.div className="rounded-2xl p-8 text-center mb-6" style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow-lg)" }}
          initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
          <p className="text-xs font-medium uppercase tracking-widest mb-4" style={{ color: "var(--text-muted)" }}>You are</p>
          <h2 className="heading-serif text-3xl sm:text-4xl mb-3" style={{ color: "var(--accent)" }}>
            {result.archetype}
          </h2>
          <p className="text-sm leading-relaxed max-w-md mx-auto mb-6" style={{ color: "var(--text-secondary)" }}>
            {result.archetypeDescription}
          </p>

          {/* Score ring */}
          <div className="relative inline-block mb-3" role="img" aria-label={`Your overall score is ${result.overall} out of 100`}>
            <svg width="140" height="140" viewBox="0 0 140 140" aria-hidden="true">
              <circle cx="70" cy="70" r="60" fill="none" stroke="#f1f5f9" strokeWidth="8" />
              <motion.circle cx="70" cy="70" r="60" fill="none" stroke={scoreColor} strokeWidth="8" strokeLinecap="round"
                strokeDasharray={`${(result.overall / 100) * 377} 377`} transform="rotate(-90 70 70)"
                initial={{ strokeDasharray: "0 377" }}
                animate={{ strokeDasharray: `${(result.overall / 100) * 377} 377` }}
                transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
              <motion.span className="text-4xl font-black tabular-nums" style={{ color: "var(--text)" }}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
                {result.overall}
              </motion.span>
              <span className="text-[10px] font-medium" style={{ color: "var(--text-muted)" }}>of 100</span>
            </div>
          </div>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            {scoreLabel} · Top <span className="font-semibold">{100 - result.overallPercentile}%</span> for ages {result.ageBracket}
          </p>
        </motion.div>

        {/* Personalized context callout: top 2 prioritized insights */}
        {profileInsights.length > 0 && (
          <motion.div className="rounded-xl p-5 mb-6 border" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "var(--text-muted)" }}>Based on your profile</p>
            <div className="space-y-3 text-sm" style={{ color: "var(--text-secondary)" }}>
              {profileInsights.map((insight, i) => (
                <p key={i}>
                  {insight.body.split(insight.highlight).map((part, j, arr) => (
                    <span key={j}>
                      {part}
                      {j < arr.length - 1 && <strong style={{ color: "var(--text)" }}>{insight.highlight}</strong>}
                    </span>
                  ))}
                </p>
              ))}
            </div>
          </motion.div>
        )}

        {/* Top wins + gaps: at-a-glance summary */}
        {(result.topStrengths.length > 0 || result.topGaps.length > 0) && (
          <motion.div className="grid sm:grid-cols-2 gap-3 mb-6"
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
            {result.topStrengths.length > 0 && (
              <div className="rounded-xl p-5 border" style={{ background: "var(--bg-card)", borderColor: "var(--green-border)" }}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "var(--green-light)", color: "var(--green)" }} aria-hidden="true">
                    <TrendingUp size={14} />
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Where you're ahead</p>
                </div>
                <ul className="space-y-2">
                  {result.topStrengths.map((c) => (
                    <li key={c.id} className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 min-w-0">
                        <span className="flex-shrink-0" style={{ color: c.color }}>{catIcons[c.id]}</span>
                        <span className="truncate" style={{ color: "var(--text)" }}>{c.label}</span>
                      </span>
                      <span className="text-xs font-semibold tabular-nums flex-shrink-0 ml-2" style={{ color: "var(--green)" }}>
                        +{c.diff} vs peers
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {result.topGaps.length > 0 && (
              <div className="rounded-xl p-5 border" style={{ background: "var(--bg-card)", borderColor: "var(--red-border)" }}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "var(--red-light)", color: "var(--red)" }} aria-hidden="true">
                    <TrendingDown size={14} />
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Biggest gaps to close</p>
                </div>
                <ul className="space-y-2">
                  {result.topGaps.map((c) => (
                    <li key={c.id} className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 min-w-0">
                        <span className="flex-shrink-0" style={{ color: c.color }}>{catIcons[c.id]}</span>
                        <span className="truncate" style={{ color: "var(--text)" }}>{c.label}</span>
                      </span>
                      <span className="text-xs font-semibold tabular-nums flex-shrink-0 ml-2" style={{ color: "var(--red)" }}>
                        {c.diff} vs peers
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        )}

        {/* Radar overview */}
        <motion.div className="rounded-2xl p-6 mb-6" style={{ background: "var(--bg-card)", border: "1px solid var(--border)", boxShadow: "var(--shadow-md)" }}
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}>
          <p className="text-xs font-semibold uppercase tracking-wider mb-4" style={{ color: "var(--text-muted)" }}>Your profile</p>
          <div
            role="img"
            aria-label={`Radar chart comparing your scores to peers your age. ${result.categories.map((c) => `${c.label} ${c.score}, peers ${c.peerAvg}`).join("; ")}.`}
            style={{ height: 260 }}
          >
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e8e4df" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: "#8e8ea0" }} />
                <Radar name="Peers" dataKey="peers" stroke="#d4cfc8" fill="#d4cfc8" fillOpacity={0.12} strokeWidth={1.5} strokeDasharray="3 3" />
                <Radar name="You" dataKey="you" stroke="#4338ca" fill="#4338ca" fillOpacity={0.15} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center gap-6 text-[11px]" style={{ color: "var(--text-muted)" }}>
            <span className="flex items-center gap-1.5"><span className="w-3 h-[2px] rounded" style={{ background: "#4338ca" }} /> You</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-[2px] rounded" style={{ background: "#d4cfc8" }} /> Others your age</span>
          </div>
        </motion.div>

        {/* Share card */}
        <motion.div className="mb-6" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }}>
          <div className="flex items-center justify-between mb-3 gap-2 no-print">
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Your score card</p>
            <div className="flex items-center gap-2">
              <button
                onClick={copyLink}
                aria-label="Copy share link"
                className="text-xs font-medium flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all hover:bg-gray-50"
                style={{ borderColor: "var(--border)", color: shareCopied ? "var(--green)" : "var(--text-secondary)" }}
              >
                {shareCopied ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy link</>}
              </button>
              <button
                onClick={shareResults}
                aria-label="Share your results"
                className="text-xs font-semibold flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white transition-all hover:scale-[1.02]"
                style={{ background: "var(--accent)" }}
              >
                <Share2 size={12} /> Share
              </button>
            </div>
          </div>
          <ShareCard result={result} />
          <div className="flex items-center justify-center gap-3 mt-3 no-print">
            <button
              onClick={openShareImage}
              className="text-xs font-semibold flex items-center gap-1.5 px-4 py-2 rounded-lg text-white transition-all hover:scale-[1.02]"
              style={{ background: "var(--accent)" }}
            >
              Open shareable image
            </button>
            <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              Or long-press the card above to save it.
            </p>
          </div>
        </motion.div>

        {/* Category-by-category detail */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4 gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
              Detailed breakdown
            </p>
            <button
              onClick={allExpanded ? collapseAllCats : expandAllCats}
              className="text-xs font-medium hover:underline no-print"
              style={{ color: "var(--accent)" }}
            >
              {allExpanded ? "Collapse all" : "Expand all"}
            </button>
          </div>
          <div className="space-y-3">
            {result.categories.map((cat, i) => {
              const insight = getInsight(cat.id, cat.score, cat.peerAvg, result.ageBracket);
              const isOpen = expandedCats.has(cat.id);
              const statusIcon = cat.status === "ahead" ? <TrendingUp size={14} /> : cat.status === "behind" ? <TrendingDown size={14} /> : <MinusCircle size={14} />;
              const statusColor = cat.status === "ahead" ? "var(--green)" : cat.status === "behind" ? "var(--red)" : "var(--yellow)";
              const statusBg = cat.status === "ahead" ? "#ecfdf5" : cat.status === "behind" ? "#fef2f2" : "#fffbeb";

              return (
                <motion.div key={cat.id} className="rounded-xl border overflow-hidden category-card"
                  style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + i * 0.05 }}>

                  <button onClick={() => toggleCat(cat.id)}
                    aria-expanded={isOpen}
                    aria-controls={`cat-detail-${cat.id}`}
                    className="w-full text-left px-5 py-4 flex items-center gap-3 transition-colors hover:bg-gray-50/50">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: statusBg, color: statusColor }}>
                      {catIcons[cat.id]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold" style={{ color: "var(--text)" }}>{cat.label}</span>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full" style={{ background: statusBg, color: statusColor }}>
                          {cat.status === "ahead" ? "Ahead" : cat.status === "behind" ? "Behind" : "On track"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 max-w-[140px] h-1.5 rounded-full overflow-hidden" style={{ background: "#e8e4df" }}>
                          <div className="h-full rounded-full" style={{ width: `${cat.score}%`, background: cat.color }} />
                        </div>
                        <span className="text-xs font-bold tabular-nums" style={{ color: "var(--text)" }}>{cat.score}</span>
                        <span className="text-[10px]" style={{ color: "var(--text-muted)" }}>/ 100</span>
                      </div>
                    </div>
                    <ChevronDown size={16} className="transition-transform flex-shrink-0" style={{ color: "var(--text-muted)", transform: isOpen ? "rotate(180deg)" : "" }} />
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div id={`cat-detail-${cat.id}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                        <div className="px-5 pb-5 pt-2 border-t space-y-4" style={{ borderColor: "var(--border)" }}>
                          {/* Percentile */}
                          <div className="rounded-lg p-3" style={{ background: "var(--bg-subtle)" }}>
                            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                              You scored higher than <span className="font-bold" style={{ color: "var(--text)" }}>{cat.percentile}%</span> of people ages {result.ageBracket} in this area.
                            </p>
                          </div>

                          {/* What this means */}
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "var(--text-muted)" }}>What this means</p>
                            <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{insight.whatThisMeans}</p>
                          </div>

                          {/* Why it matters */}
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "var(--text-muted)" }}>Why it matters</p>
                            <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{insight.whyItMatters}</p>
                          </div>

                          {/* Action steps */}
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>What to do</p>
                            <div className="space-y-2">
                              {insight.actionSteps.map((step, j) => (
                                <div key={j} className="flex gap-2.5 text-sm" style={{ color: "var(--text-secondary)" }}>
                                  <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-[10px] font-bold" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>{j + 1}</div>
                                  <span className="leading-relaxed">{step}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Meta */}
                          <div className="flex gap-4 pt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                            <span className="flex items-center gap-1"><Clock size={12} /> {insight.timeToFix}</span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Premium action plan: gated behind $9.99 unlock.
            - Free preview: top-priority plan (the "behind" category) is shown.
            - Below that, paywall card OR full PremiumPlan if unlocked. */}
        <ActionPlanSection
          result={result}
          age={age}
          savings={savings}
          dependents={dependents}
          showAll={false}
          onToggle={() => {}}
          previewOnly={!unlocked}
        />

        <div id="premium-anchor" />
        {unlocked ? (
          <div className="mb-6 space-y-6">
            <PremiumPlan
              result={result}
              age={age}
              income={income}
              savings={savings}
              dependents={dependents}
              runId={runId}
              justUnlocked={justUnlocked}
            />
            <ReportArtifact
              permalink={typeof window !== "undefined" ? buildShareUrl({ age, income, savings, dependents, answers }) : ""}
              score={result.overall}
              archetype={result.archetype}
              onPrint={printReport}
            />
          </div>
        ) : (
          <div className="mb-6 no-print">
            <PaywallCard onUnlock={handleUnlock} />
          </div>
        )}

        {/* Action bar: save, share, retake */}
        <motion.div className="rounded-xl p-5 mb-6 border no-print" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85 }}>
          <p className="text-sm font-semibold mb-1" style={{ color: "var(--text)" }}>Keep this report</p>
          <p className="text-xs mb-4" style={{ color: "var(--text-muted)" }}>This page lives at a unique link. Save it, print it, or share it later.</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <button
              onClick={printReport}
              className="flex items-center justify-center gap-1.5 text-xs font-medium py-2.5 rounded-lg border transition-colors hover:bg-gray-50"
              style={{ borderColor: "var(--border)", color: "var(--text)" }}
            >
              <Printer size={14} /> Print or save PDF
            </button>
            <button
              onClick={copyLink}
              className="flex items-center justify-center gap-1.5 text-xs font-medium py-2.5 rounded-lg border transition-colors hover:bg-gray-50"
              style={{ borderColor: "var(--border)", color: shareCopied ? "var(--green)" : "var(--text)" }}
            >
              {shareCopied ? <><Check size={14} /> Link copied</> : <><Copy size={14} /> Copy link</>}
            </button>
            <button
              onClick={onRestart}
              className="flex items-center justify-center gap-1.5 text-xs font-medium py-2.5 rounded-lg border transition-colors hover:bg-gray-50 col-span-2 sm:col-span-1"
              style={{ borderColor: "var(--border)", color: "var(--text-secondary)" }}
            >
              <RotateCcw size={14} /> Retake
            </button>
          </div>
        </motion.div>
        <div className="pt-4 border-t text-center" style={{ borderColor: "var(--border)" }}>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Benchmarks from Federal Reserve SCF, Pew Research, Gallup, CDC, and CFPB. Not financial, legal, or medical advice.
          </p>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// ACTION PLAN SECTION
// Detailed, real action plans pulled from actionPlans.ts. The earlier paywall
// promised this content; now we just show it. No fake gate.
// ═══════════════════════════════════════════════════════

function ActionPlanSection({ result, age, savings, dependents, showAll, onToggle, previewOnly = false }: {
  result: ScoreResult;
  age: number;
  savings: string;
  dependents: string;
  showAll: boolean;
  onToggle: () => void;
  previewOnly?: boolean;
}) {
  // Collect plans across the categories that need work, ordered by category status.
  const orderedCategories = [...result.categories].sort((a, b) => a.score - b.score);
  const plansByCategory = orderedCategories.flatMap((cat) => {
    const plans = getActionPlan(cat.id, cat.score, age, savings, dependents);
    return plans.map((plan) => ({ category: cat, plan }));
  });

  if (plansByCategory.length === 0) return null;

  // In preview mode (free tier), show only the highest-priority plan.
  // In unlocked mode, the PremiumPlan component handles the full picture, so this
  // section is purely a teaser of the first plan.
  const visible = previewOnly ? plansByCategory.slice(0, 1) : showAll ? plansByCategory : plansByCategory.slice(0, 1);

  return (
    <motion.div className="rounded-2xl mb-6 overflow-hidden border"
      style={{ background: "var(--bg-card)", borderColor: "var(--border)", boxShadow: "var(--shadow-md)" }}
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75 }}>
      <div className="p-6 sm:p-7 border-b" style={{ borderColor: "var(--border)" }}>
        <h3 className="heading-serif text-2xl mb-2" style={{ color: "var(--text)" }}>
          {previewOnly ? "A taste of your action plan" : "Your action plan"}
        </h3>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          {previewOnly
            ? `Below is the first plan, free. The full 90-day roadmap with ${plansByCategory.length} sequenced plans, personalized math, sourced benchmarks, and conversation scripts is in your premium plan.`
            : plansByCategory.length === 1
              ? "One concrete plan tailored to your biggest gap."
              : `${plansByCategory.length} concrete plans, ordered by where you'll get the biggest return.`}
        </p>
      </div>
      <div className="p-5 sm:p-6 space-y-4">
        {visible.map(({ category, plan }, i) => (
          <div key={`${category.id}-${i}`} className="rounded-xl p-5 border" style={{ background: "var(--bg-subtle)", borderColor: "var(--border)" }}>
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
                    {category.label}
                  </span>
                  <span className="text-[10px] font-medium" style={{ color: "var(--text-muted)" }}>
                    {plan.difficulty} · {plan.timeEstimate}
                  </span>
                </div>
                <h4 className="text-base font-bold leading-snug" style={{ color: "var(--text)" }}>{plan.title}</h4>
              </div>
            </div>
            <p className="text-sm leading-relaxed mb-4 italic" style={{ color: "var(--text-secondary)" }}>
              {plan.whyNow}
            </p>
            <div className="space-y-2 mb-4">
              {plan.steps.map((step, j) => (
                <div key={j} className="flex gap-2.5 text-sm" style={{ color: "var(--text-secondary)" }}>
                  <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-[10px] font-bold" style={{ background: "var(--accent-light)", color: "var(--accent)" }}>
                    {j + 1}
                  </div>
                  <span className="leading-relaxed">{step}</span>
                </div>
              ))}
            </div>
            {plan.tools.length > 0 && (
              <div className="pt-3 border-t" style={{ borderColor: "var(--border)" }}>
                <p className="text-[10px] font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>Tools to try</p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {plan.tools.map((tool) => (
                    <li key={tool.name} className="text-xs flex items-baseline gap-2" style={{ color: "var(--text)" }}>
                      <span className="w-1 h-1 rounded-full flex-shrink-0" style={{ background: "var(--accent)" }} aria-hidden="true" />
                      <span><span className="font-semibold">{tool.name}</span> <span style={{ color: "var(--text-muted)" }}>· {tool.cost}</span></span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}

        {plansByCategory.length > 1 && !previewOnly && (
          <button
            onClick={onToggle}
            aria-expanded={showAll}
            className="w-full py-3 rounded-xl text-sm font-semibold transition-all hover:bg-gray-50 border flex items-center justify-center gap-2 no-print"
            style={{ borderColor: "var(--border)", color: "var(--accent)" }}
          >
            {showAll
              ? <>Show less <ChevronDown size={14} className="rotate-180" /></>
              : <>Show all {plansByCategory.length} plans <ChevronDown size={14} /></>}
          </button>
        )}
      </div>
    </motion.div>
  );
}