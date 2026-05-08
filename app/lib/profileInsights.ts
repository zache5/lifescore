// Generates a ranked list of personalized insights based on the user's profile
// and category scores. Caller takes the top N to avoid wall-of-text overflow.

import type { ScoreResult } from "../data/scoring";

export interface ProfileInsight {
  body: string;
  highlight: string;
  severity: number; // higher = show first
}

export function getProfileInsights(
  result: ScoreResult,
  age: number,
  savings: string,
  dependents: string
): ProfileInsight[] {
  const insights: ProfileInsight[] = [];
  const cat = (id: string) => result.categories.find((c) => c.id === id);
  const legalScore = cat("legal")?.score ?? 100;
  const financialScore = cat("financial")?.score ?? 100;
  const digitalScore = cat("digital")?.score ?? 100;
  const hasDeps =
    dependents && dependents !== "No dependents" && dependents !== "Prefer not to say";

  // Dependents + low legal: highest severity. People who have kids or care for someone
  // are the ones with the most at stake if legal docs are missing.
  if (hasDeps && legalScore < 60) {
    insights.push({
      highlight: dependents.toLowerCase(),
      body: `With ${dependents.toLowerCase()}, your legal readiness matters more than for most people. A will, current beneficiaries, and a designated guardian aren't optional anymore.`,
      severity: 100 - legalScore + 30,
    });
  }

  // Low savings: practical financial vulnerability
  if (savings === "Less than $1,000") {
    insights.push({
      highlight: "under $1,000 saved",
      body: "With under $1,000 saved, your financial buffer is thinner than most people your age. Even getting to $2,000 would put you ahead of about 40% of your peers.",
      severity: 80,
    });
  } else if (savings === "$1K-$5K") {
    insights.push({
      highlight: "$1K to $5K",
      body: "Your savings of $1K to $5K is a start, but most financial advisors target three months of expenses. The gap to that number is usually smaller than it looks.",
      severity: 50,
    });
  }

  // Young + low legal score: education insight, lower urgency
  if (age < 30 && legalScore < 40) {
    insights.push({
      highlight: `age ${age}`,
      body: `At ${age}, only about 6% of people your age have a will. That's normal, but if you have any savings or assets, it means a court decides what happens to them if something goes wrong.`,
      severity: 40,
    });
  }

  // Digital security under 40: practical, easy fix, urgent
  if (digitalScore < 40) {
    insights.push({
      highlight: "digital security",
      body: "Your digital security score is one of your biggest vulnerabilities. One compromised password can cascade into your bank, email, and social accounts. The fix takes about 20 minutes.",
      severity: 100 - digitalScore + 10,
    });
  }

  // Behind on financial overall
  if (financialScore < 35) {
    insights.push({
      highlight: "financial systems",
      body: "Your financial readiness isn't about how much you make. It's about the systems behind it. People earning less are scoring higher because they've automated their savings and are taking the employer 401K match.",
      severity: 100 - financialScore,
    });
  }

  return insights.sort((a, b) => b.severity - a.severity);
}
