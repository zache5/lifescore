// Personalized financial calculations driven by the user's actual inputs.
// Used in the premium roadmap to replace generic advice with specific dollar numbers.
//
// Assumptions are documented inline. Where reasonable, calculations use conservative
// midpoint estimates so the numbers feel like a floor, not a ceiling.

// ─── Input range parsers ───
// The onboarding form uses string buckets. Convert to a midpoint dollar value
// so we can do real math. "Prefer not to say" returns null.

export function parseIncomeMidpoint(income: string): number | null {
  switch (income) {
    case "Under $30K": return 22500;
    case "$30K-$50K": return 40000;
    case "$50K-$75K": return 62500;
    case "$75K-$100K": return 87500;
    case "$100K-$150K": return 125000;
    case "$150K+": return 175000;
    default: return null;
  }
}

export function parseSavingsMidpoint(savings: string): number | null {
  switch (savings) {
    case "Less than $1,000": return 500;
    case "$1K-$5K": return 3000;
    case "$5K-$15K": return 10000;
    case "$15K-$50K": return 32500;
    case "$50K-$100K": return 75000;
    case "$100K+": return 150000;
    default: return null;
  }
}

// ─── Helpers ───

function fmtUSD(n: number, opts: { decimals?: number } = {}): string {
  const d = opts.decimals ?? 0;
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: d, minimumFractionDigits: d }).format(n);
}

function round(n: number, step = 1): number {
  return Math.round(n / step) * step;
}

// Future value of monthly contribution at annual rate, compounded monthly
function fv(monthly: number, years: number, annualRate: number): number {
  const r = annualRate / 12;
  const n = years * 12;
  if (r === 0) return monthly * n;
  return monthly * ((Math.pow(1 + r, n) - 1) / r);
}

// ─── Public calculation results ───

export interface CalcResult {
  label: string;
  value: string;
  detail?: string;
  source?: string;
}

// ─── Emergency fund ───
// Estimate monthly take-home as ~75% of gross (after taxes, basic deductions).
// Estimate monthly expenses as ~85% of take-home for the average household.
// 3-month target = monthly_expenses * 3.

export function emergencyFundCalc(income: string, currentSavings: string): CalcResult[] {
  const gross = parseIncomeMidpoint(income);
  const saved = parseSavingsMidpoint(currentSavings);
  if (gross == null) {
    return [{ label: "Emergency fund target", value: "Need income to calculate" }];
  }
  const monthlyTakehome = gross * 0.75 / 12;
  const monthlyExpenses = monthlyTakehome * 0.85;
  const threeMonthTarget = round(monthlyExpenses * 3, 100);
  const sixMonthTarget = round(monthlyExpenses * 6, 100);
  const results: CalcResult[] = [
    { label: "Estimated monthly expenses", value: fmtUSD(round(monthlyExpenses, 50)), detail: "Based on ~75% take-home, ~85% of that to expenses", source: "BLS Consumer Expenditure Survey averages" },
    { label: "3-month emergency fund target", value: fmtUSD(threeMonthTarget) },
    { label: "6-month emergency fund target", value: fmtUSD(sixMonthTarget) },
  ];
  if (saved != null) {
    const gap = Math.max(0, threeMonthTarget - saved);
    if (gap > 0) {
      // At $300/mo into a 4.5% APY HYSA
      const monthsTo3M = Math.ceil(gap / 300);
      results.push({
        label: "Months to hit 3-month target at $300/mo savings",
        value: `${monthsTo3M} months`,
        detail: `At ${fmtUSD(300)}/mo into a 4.5% APY HYSA, you'd reach ${fmtUSD(threeMonthTarget)} in ${monthsTo3M} months.`,
      });
    } else {
      results.push({ label: "Emergency fund status", value: "On target", detail: `Your savings of ~${fmtUSD(saved)} already covers your 3-month target of ${fmtUSD(threeMonthTarget)}.` });
    }
  }
  return results;
}

// ─── 401(k) match ───
// Common employer match: 50% of contributions up to 6% of salary (= 3% match).
// Vanguard 2024 reports average employer contribution of ~4.6%.
// We model: 4% employer match, requires 4% from employee.

export function match401kCalc(income: string, age: number): CalcResult[] {
  const gross = parseIncomeMidpoint(income);
  if (gross == null) return [{ label: "401(k) match value", value: "Need income to calculate" }];
  const matchRate = 0.04;
  const annualMatch = Math.round(gross * matchRate);
  const yearsToRetirement = Math.max(5, 65 - age);
  // Lifetime value if invested at 7% real return, contributing each year.
  const lifetimeValue = Math.round(fv(annualMatch / 12, yearsToRetirement, 0.07));
  const fiveYearLost = annualMatch * 5;
  return [
    { label: "Annual employer match if you contribute 4% of salary", value: fmtUSD(annualMatch), detail: "Assumes a typical 4% employer 401(k) match.", source: "Vanguard How America Saves 2024" },
    { label: "Lifetime value if invested at 7% real return until 65", value: fmtUSD(lifetimeValue), detail: `${yearsToRetirement} years of compounding the annual match.` },
    { label: "5-year cost of skipping the match", value: fmtUSD(fiveYearLost), detail: "Money your employer would have paid you, walked away from." },
  ];
}

// ─── Savings projection ───
// Show what consistent saving compounds to.

export function savingsProjection(monthly: number, annualRate = 0.045): CalcResult[] {
  return [
    { label: `${fmtUSD(monthly)}/mo for 1 year at ${(annualRate * 100).toFixed(1)}% APY`, value: fmtUSD(round(fv(monthly, 1, annualRate), 10)) },
    { label: `${fmtUSD(monthly)}/mo for 5 years`, value: fmtUSD(round(fv(monthly, 5, annualRate), 10)) },
    { label: `${fmtUSD(monthly)}/mo for 10 years`, value: fmtUSD(round(fv(monthly, 10, annualRate), 10)) },
  ];
}

// ─── Will & probate exposure ───

export function probateCalc(savings: string, dependents: string): CalcResult[] {
  const saved = parseSavingsMidpoint(savings);
  const hasDeps = dependents && dependents !== "No dependents" && dependents !== "Prefer not to say";
  const results: CalcResult[] = [
    { label: "Average probate cost (no will, modest estate)", value: "$3,000–$8,000", source: "ABA estate planning resources" },
    { label: "Average time in probate (no will)", value: "6–12 months", source: "Multi-state court administrator data" },
    { label: "Cost of a basic will online", value: "$0–$150", detail: "FreeWill is free; Trust & Will starts at $69; LegalZoom around $89." },
  ];
  if (saved != null && saved > 0) {
    results.push({
      label: "Your estate exposure (assets that would go through probate)",
      value: `~${fmtUSD(saved)}+`,
      detail: "This is just liquid savings. Add retirement accounts, vehicles, and any equity to get the full picture.",
    });
  }
  if (hasDeps) {
    results.push({
      label: "Custody decision (without a will)",
      value: "Court decides",
      detail: `With ${dependents.toLowerCase()}, intestate succession means a judge - not you - chooses guardianship.`,
    });
  }
  return results;
}

// ─── Identity theft exposure ───

export function identityTheftCalc(): CalcResult[] {
  return [
    { label: "Median financial loss from identity theft", value: "$500", source: "FTC Consumer Sentinel 2023" },
    { label: "Mean financial loss (long tail)", value: "~$1,500", source: "Identity Theft Resource Center 2023", detail: "Mean is much higher than median because of severe cases." },
    { label: "Median time to resolve", value: "~7 hours", source: "Identity Theft Resource Center 2023" },
    { label: "Cost of a password manager", value: "$0–$36/year", detail: "Bitwarden is free; 1Password is ~$3/mo." },
    { label: "Estimated reduction in account compromise risk with 2FA + unique passwords", value: "~99%", source: "Microsoft / Google account security research" },
  ];
}

// ─── Renters insurance value ───

export function rentersInsuranceCalc(income: string): CalcResult[] {
  const gross = parseIncomeMidpoint(income);
  // Estimate replacement cost of belongings as 3 months of gross income (rough rule of thumb)
  const replacement = gross != null ? Math.round(gross * 0.25 / 1000) * 1000 : 20000;
  return [
    { label: "Typical renters insurance cost", value: "$12–$25/month", source: "Insurance Information Institute" },
    { label: "Estimated replacement cost of your belongings", value: fmtUSD(replacement), detail: "Quick estimate at ~25% of annual income. Real value is whatever you'd have to repurchase." },
    { label: "Annual cost of renters insurance vs. replacement value", value: `${fmtUSD(180)} / ${fmtUSD(replacement)}`, detail: `That's about ${(180 / replacement * 100).toFixed(2)}% of replacement value per year.` },
  ];
}

// ─── Total premium math ───
// One catch-all that returns a "cost of inaction" headline for the report.

export function costOfInactionHeadline(income: string, age: number, savings: string, dependents: string): { dollars: number; bullets: string[] } {
  let total = 0;
  const bullets: string[] = [];
  const gross = parseIncomeMidpoint(income);
  if (gross != null) {
    const annualMatch = Math.round(gross * 0.04);
    if (annualMatch > 0) {
      total += annualMatch * 5;
      bullets.push(`${fmtUSD(annualMatch * 5)} in employer 401(k) match over 5 years if you don't capture it`);
    }
  }
  const hasDeps = dependents && dependents !== "No dependents" && dependents !== "Prefer not to say";
  if (hasDeps) {
    total += 5000;
    bullets.push("$3,000-$8,000 in probate costs if no will exists");
  }
  total += 1500; // identity theft mean
  bullets.push("~$1,500 mean financial cost of identity theft (preventable with a password manager)");
  if (gross != null) {
    const savedYr = Math.round(gross * 0.05);
    total += savedYr;
    bullets.push(`~${fmtUSD(savedYr)}/year you could redirect into savings or investments by automating it`);
  }
  return { dollars: total, bullets };
}
