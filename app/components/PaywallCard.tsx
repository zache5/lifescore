"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Lock, Sparkles, Calculator, MessageSquare, BarChart3, ListChecks } from "lucide-react";

const FEATURES = [
  {
    icon: ListChecks,
    title: "Your 90-day plan, week by week",
    body: "Sequenced from quick wins to compound moves. Live checklist that saves your progress.",
  },
  {
    icon: Calculator,
    title: "The math, on your numbers",
    body: "Specific dollar amounts using your income, savings, age, and dependents. Emergency fund target, employer match cost, probate exposure, identity theft risk.",
  },
  {
    icon: BarChart3,
    title: "Where everyone else stands",
    body: "Full benchmark deep-dive with sources. Federal Reserve, Pew, CDC, Caring.com. The data behind your score.",
  },
  {
    icon: MessageSquare,
    title: "Scripts for the hard conversations",
    body: "Email HR about your 401(k). Talk to your parents about their will. Cancel a subscription that won't let you go. The exact words.",
  },
];

export default function PaywallCard({ onUnlock }: { onUnlock: () => Promise<void> | void }) {
  const [loading, setLoading] = useState(false);

  async function handleUnlock() {
    if (loading) return;
    setLoading(true);
    try {
      await onUnlock();
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      className="rounded-2xl overflow-hidden border"
      style={{ borderColor: "var(--border)", boxShadow: "var(--shadow-xl)" }}
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75 }}
    >
      {/* Hero */}
      <div className="p-7 sm:p-9 text-center" style={{ background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)", color: "#ffffff" }}>
        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest mb-3 px-3 py-1 rounded-full" style={{ background: "rgba(251, 191, 36, 0.15)", color: "#fbbf24" }}>
          <Sparkles size={11} aria-hidden="true" /> Your full plan
        </div>
        <h3 className="heading-serif text-2xl sm:text-3xl mb-3">A 90-day plan built around your specific gaps</h3>
        <p className="text-sm sm:text-base max-w-md mx-auto" style={{ color: "#c7d2fe" }}>
          Same content a fee-only planner charges $200 for. One-time payment. No subscription. Yours forever.
        </p>
      </div>

      {/* What's included */}
      <div className="p-6 sm:p-7" style={{ background: "var(--bg-card)" }}>
        <p className="text-[11px] font-semibold uppercase tracking-widest mb-4" style={{ color: "var(--text-muted)" }}>What you get</p>
        <ul className="space-y-4 mb-6">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <li key={f.title} className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "var(--accent-light)", color: "var(--accent)" }} aria-hidden="true">
                  <Icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold leading-snug" style={{ color: "var(--text)" }}>{f.title}</p>
                  <p className="text-xs leading-relaxed mt-1" style={{ color: "var(--text-secondary)" }}>{f.body}</p>
                </div>
              </li>
            );
          })}
        </ul>

        {/* Pricing + CTA */}
        <div className="rounded-xl p-5 border" style={{ borderColor: "var(--border)", background: "var(--bg-subtle)" }}>
          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-3xl font-black" style={{ color: "var(--text)" }}>$9.99</span>
            <span className="text-sm" style={{ color: "var(--text-muted)" }}>one-time, lifetime access</span>
          </div>
          <p className="text-xs mb-4" style={{ color: "var(--text-muted)" }}>
            Includes a printable PDF of the full report and free retakes to track progress.
          </p>
          <button
            onClick={handleUnlock}
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 text-white font-semibold py-3.5 rounded-xl transition-all hover:scale-[1.01] disabled:opacity-60"
            style={{ background: "var(--accent)" }}
          >
            <Lock size={14} aria-hidden="true" /> {loading ? "Opening checkout…" : "Unlock the full plan"}
          </button>
          <p className="text-[10px] text-center mt-3" style={{ color: "var(--text-muted)" }}>
            Secure checkout via Stripe. 7-day refund if you don't get value.
          </p>
        </div>

        {/* Compare to alternatives */}
        <div className="mt-5 pt-5 border-t grid grid-cols-3 gap-3 text-center" style={{ borderColor: "var(--border)" }}>
          {[
            { label: "Fee-only planner", price: "$200" },
            { label: "Estate-planning attorney", price: "$300+" },
            { label: "Same content here", price: "$9.99" },
          ].map((row, i) => (
            <div key={i}>
              <p className="text-[10px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>{row.label}</p>
              <p className="text-sm font-bold mt-1" style={{ color: i === 2 ? "var(--accent)" : "var(--text-secondary)" }}>{row.price}</p>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
