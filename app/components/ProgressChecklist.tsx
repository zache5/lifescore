"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Clock, ChevronDown, Sparkles } from "lucide-react";
import type { RoadmapPhase, RoadmapItem } from "../lib/roadmap";
import { totalRoadmapItems } from "../lib/roadmap";

// Per-result key. Using the encoded share hash means a shared link to your
// results does NOT inherit the original user's checklist progress.
const KEY_PREFIX = "lifescore.progress.v1.";

function loadProgress(key: string): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function saveProgress(key: string, state: Record<string, boolean>) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {}
}

export default function ProgressChecklist({ phases, runId }: { phases: RoadmapPhase[]; runId: string }) {
  const storageKey = `${KEY_PREFIX}${runId}`;
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [openPhases, setOpenPhases] = useState<Set<string>>(new Set(phases[0] ? [phases[0].id] : []));

  useEffect(() => { setDone(loadProgress(storageKey)); }, [storageKey]);

  // Open every phase before printing so the full plan ends up on paper.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onBeforePrint = () => setOpenPhases(new Set(phases.map((p) => p.id)));
    window.addEventListener("beforeprint", onBeforePrint);
    return () => window.removeEventListener("beforeprint", onBeforePrint);
  }, [phases]);

  const total = totalRoadmapItems(phases);
  const completedCount = useMemo(() => Object.values(done).filter(Boolean).length, [done]);
  const percent = total === 0 ? 0 : Math.round((completedCount / total) * 100);

  function toggle(itemId: string) {
    setDone((prev) => {
      const next = { ...prev, [itemId]: !prev[itemId] };
      saveProgress(storageKey, next);
      return next;
    });
  }

  return (
    <div className="rounded-2xl border" style={{ background: "var(--bg-card)", borderColor: "var(--border)", boxShadow: "var(--shadow-md)" }}>
      {/* Header with progress */}
      <div className="p-6 sm:p-7 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-baseline justify-between gap-3 mb-3">
          <h3 className="heading-serif text-xl sm:text-2xl" style={{ color: "var(--text)" }}>Your 90-day plan</h3>
          <span className="text-sm font-bold tabular-nums" style={{ color: "var(--text)" }}>
            {completedCount}<span style={{ color: "var(--text-muted)" }}> / {total}</span>
          </span>
        </div>
        <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: "var(--border)" }}>
          <motion.div
            className="h-full rounded-full"
            style={{ background: percent === 100 ? "var(--green)" : "var(--accent)" }}
            initial={false}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${percent}% complete`}
          />
        </div>
        <p className="text-xs mt-2" style={{ color: "var(--text-muted)" }}>
          {percent === 0
            ? "Check items off as you complete them. Progress saves automatically on this device."
            : percent < 100
            ? `${percent}% done. Keep going.`
            : "All done. Take the assessment again to see your score move."}
        </p>
      </div>

      {/* Phases */}
      <div className="divide-y" style={{ borderColor: "var(--border)" }}>
        {phases.map((phase) => {
          const phaseDone = phase.items.filter((i) => done[i.id]).length;
          const isOpen = openPhases.has(phase.id);
          const togglePhase = () => {
            setOpenPhases((prev) => {
              const next = new Set(prev);
              if (next.has(phase.id)) next.delete(phase.id); else next.add(phase.id);
              return next;
            });
          };
          return (
            <div key={phase.id} className="category-card">
              <button
                onClick={togglePhase}
                aria-expanded={isOpen}
                aria-controls={`phase-${phase.id}`}
                className="w-full text-left p-5 sm:p-6 flex items-center gap-4 transition-colors hover:bg-gray-50/40"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: "var(--accent)" }}>{phase.label}</p>
                  <p className="text-sm font-semibold mb-0.5" style={{ color: "var(--text)" }}>{phase.subtitle}</p>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    {phaseDone === phase.items.length && phase.items.length > 0
                      ? "All done"
                      : `${phaseDone} / ${phase.items.length} done`}
                  </p>
                </div>
                <ChevronDown size={18} className="flex-shrink-0 transition-transform" style={{ color: "var(--text-muted)", transform: isOpen ? "rotate(180deg)" : "" }} aria-hidden="true" />
              </button>
              {/* Children stay in DOM so print captures every phase even if collapsed. */}
              <motion.div
                id={`phase-${phase.id}`}
                initial={false}
                animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
                transition={{ duration: 0.25 }}
                aria-hidden={!isOpen}
                style={{ overflow: "hidden" }}
              >
                <ul className="p-3 sm:p-4 pt-0 space-y-2">
                  {phase.items.map((item) => (
                    <ChecklistItem key={item.id} item={item} checked={!!done[item.id]} onToggle={() => toggle(item.id)} />
                  ))}
                </ul>
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Celebration footer when complete */}
      {percent === 100 && (
        <div className="p-5 flex items-center gap-3" style={{ background: "var(--green-light)" }}>
          <Sparkles size={18} style={{ color: "var(--green)" }} aria-hidden="true" />
          <p className="text-sm font-semibold" style={{ color: "var(--text)" }}>
            All 90 days complete. Retake the assessment to see how your score moved.
          </p>
        </div>
      )}
    </div>
  );
}

function ChecklistItem({ item, checked, onToggle }: { item: RoadmapItem; checked: boolean; onToggle: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="rounded-xl border" style={{ background: "var(--bg-subtle)", borderColor: "var(--border)" }}>
      <div className="flex items-start gap-3 p-3 sm:p-4">
        <button
          onClick={onToggle}
          aria-pressed={checked}
          aria-label={checked ? `Mark "${item.title}" as not done` : `Mark "${item.title}" as done`}
          className="flex-shrink-0 w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all hover:scale-105 mt-0.5"
          style={{
            borderColor: checked ? "var(--green)" : "var(--border-hover)",
            background: checked ? "var(--green)" : "transparent",
          }}
        >
          {checked && <Check size={14} className="text-white" strokeWidth={3} aria-hidden="true" />}
        </button>
        <div className="flex-1 min-w-0">
          <button
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="text-left w-full"
          >
            <p className={`text-sm font-semibold leading-snug ${checked ? "line-through" : ""}`} style={{ color: checked ? "var(--text-muted)" : "var(--text)" }}>
              {item.title}
            </p>
            <p className="flex items-center gap-1.5 mt-1 text-[11px]" style={{ color: "var(--text-muted)" }}>
              <Clock size={11} aria-hidden="true" /> {item.effort}
              <span aria-hidden="true">·</span>
              <span>{open ? "Hide details" : "How to do this"}</span>
            </p>
          </button>
          <AnimatePresence initial={false}>
            {open && (
              <motion.p
                className="text-xs leading-relaxed mt-2"
                style={{ color: "var(--text-secondary)" }}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {item.detail}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </li>
  );
}
