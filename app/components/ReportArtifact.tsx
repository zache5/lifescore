"use client";

// The "what you bought" card. Shown only after unlock.
// Three things:
//   1) The permanent URL — explained as their "account" with copy-to-clipboard
//   2) Email-me-this-report — POSTs to /api/email-report
//   3) Download as PDF — triggers the existing print path
//
// All three are presented side-by-side so the artifact feels concrete.

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bookmark, Copy, Check, Mail, Printer, AlertCircle } from "lucide-react";

interface Props {
  permalink: string;
  score: number;
  archetype: string;
  onPrint: () => void;
}

export default function ReportArtifact({ permalink, score, archetype, onPrint }: Props) {
  const [copied, setCopied] = useState(false);
  const [emailValue, setEmailValue] = useState("");
  const [emailState, setEmailState] = useState<"idle" | "sending" | "sent" | "error" | "not-configured">("idle");
  const [emailError, setEmailError] = useState("");

  function copyLink() {
    if (typeof navigator === "undefined") return;
    navigator.clipboard.writeText(permalink).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }).catch(() => {});
  }

  async function sendEmail(e: React.FormEvent) {
    e.preventDefault();
    if (emailState === "sending") return;
    setEmailState("sending");
    setEmailError("");
    try {
      const res = await fetch("/api/email-report", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: emailValue, reportUrl: permalink, score, archetype }),
      });
      const data = await res.json();
      if (data?.ok) {
        setEmailState("sent");
        setTimeout(() => setEmailState("idle"), 4000);
      } else if (data?.error === "email-not-configured") {
        setEmailState("not-configured");
      } else {
        setEmailState("error");
        setEmailError(data?.error || "Send failed");
      }
    } catch {
      setEmailState("error");
      setEmailError("Network error");
    }
  }

  return (
    <div className="rounded-2xl border overflow-hidden no-print" style={{ background: "var(--bg-card)", borderColor: "var(--border)", boxShadow: "var(--shadow-md)" }}>
      <div className="p-6 sm:p-7">
        <div className="flex items-center gap-2 mb-2">
          <Bookmark size={18} style={{ color: "var(--accent)" }} aria-hidden="true" />
          <h3 className="heading-serif text-xl sm:text-2xl" style={{ color: "var(--text)" }}>Your report, saved</h3>
        </div>
        <p className="text-sm mb-5" style={{ color: "var(--text-secondary)" }}>
          The link below is your account. There is no login. Bookmark it, email it to yourself, or open it on another device. It works anywhere and contains your full unlocked report.
        </p>

        {/* Permalink row */}
        <div className="rounded-xl p-3 sm:p-4 border flex items-center gap-2 mb-3" style={{ background: "var(--bg-subtle)", borderColor: "var(--border)" }}>
          <code className="flex-1 text-xs font-mono truncate" style={{ color: "var(--text)" }}>{permalink}</code>
          <button
            onClick={copyLink}
            aria-label="Copy your report link"
            className="flex-shrink-0 text-xs font-semibold flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors"
            style={{ background: copied ? "var(--green-light)" : "var(--accent)", color: copied ? "var(--green)" : "#ffffff" }}
          >
            {copied ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
          </button>
        </div>

        {/* Email + PDF row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Email form */}
          <form onSubmit={sendEmail} className="rounded-xl p-4 border" style={{ background: "var(--bg-subtle)", borderColor: "var(--border)" }}>
            <label className="text-[11px] font-semibold uppercase tracking-widest block mb-2" style={{ color: "var(--text-muted)" }}>
              Email me a copy
            </label>
            <div className="flex gap-2">
              <input
                type="email"
                required
                placeholder="you@email.com"
                value={emailValue}
                onChange={(e) => setEmailValue(e.target.value)}
                disabled={emailState === "sending" || emailState === "sent"}
                className="flex-1 text-sm px-3 py-2 rounded-lg border outline-none focus:border-indigo-400"
                style={{ background: "var(--bg)", borderColor: "var(--border)", color: "var(--text)" }}
              />
              <button
                type="submit"
                disabled={emailState === "sending" || emailState === "sent"}
                className="text-xs font-semibold px-4 py-2 rounded-lg text-white transition-colors disabled:opacity-60"
                style={{ background: emailState === "sent" ? "var(--green)" : "var(--accent)" }}
              >
                {emailState === "sending" ? "Sending…" : emailState === "sent" ? <><Check size={12} className="inline" /> Sent</> : <><Mail size={12} className="inline mr-1" />Send</>}
              </button>
            </div>
            <AnimatePresence>
              {emailState === "not-configured" && (
                <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                  className="text-[11px] mt-2 flex items-start gap-1.5" style={{ color: "var(--yellow)" }}>
                  <AlertCircle size={12} className="flex-shrink-0 mt-0.5" />
                  <span>Email delivery is not configured on this deployment yet. Use the Copy button above instead.</span>
                </motion.p>
              )}
              {emailState === "error" && (
                <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                  className="text-[11px] mt-2" style={{ color: "var(--red)" }}>
                  {emailError}. Try again or use Copy.
                </motion.p>
              )}
            </AnimatePresence>
          </form>

          {/* Download PDF */}
          <button
            onClick={onPrint}
            className="rounded-xl p-4 border text-left transition-colors hover:bg-gray-50/50"
            style={{ background: "var(--bg-subtle)", borderColor: "var(--border)" }}
          >
            <p className="text-[11px] font-semibold uppercase tracking-widest mb-2" style={{ color: "var(--text-muted)" }}>Save offline</p>
            <div className="flex items-center gap-2">
              <Printer size={16} style={{ color: "var(--accent)" }} aria-hidden="true" />
              <span className="text-sm font-semibold" style={{ color: "var(--text)" }}>Download PDF</span>
            </div>
            <p className="text-[11px] mt-1.5" style={{ color: "var(--text-muted)" }}>Opens print dialog. Pick "Save as PDF" as the destination.</p>
          </button>
        </div>
      </div>
    </div>
  );
}
