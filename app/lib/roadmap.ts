// Generates a 90-day roadmap by sequencing action items across weeks.
// Items are grouped into phases: Week 1 (immediate quick wins), Weeks 2-4 (foundations),
// Month 2 (depth), Month 3 (consolidation).
//
// The premium-only checklist component renders this and persists checkbox state.

import type { ScoreResult, CategoryScore } from "../data/scoring";

export interface RoadmapItem {
  id: string;
  category: string;
  title: string;
  detail: string;
  effort: "5 min" | "15 min" | "30 min" | "1 hour" | "2 hours" | "ongoing";
  impact: "foundational" | "high" | "medium";
}

export interface RoadmapPhase {
  id: string;
  label: string;
  subtitle: string;
  items: RoadmapItem[];
}

// Item library: every action a user might take.
// Include all so we can pick based on their lowest-scoring categories.
const LIB: Record<string, RoadmapItem> = {
  ice_contact: {
    id: "ice_contact",
    category: "preparedness",
    title: "Set up ICE (In Case of Emergency) contact on your phone",
    detail: "Open Contacts on your phone. Add a contact named 'ICE - <name>' with the person who should be called if something happens to you. iOS: Health app > Medical ID > Add Emergency Contact. Android: Settings > Safety & Emergency > Emergency contacts.",
    effort: "5 min",
    impact: "foundational",
  },
  memorize_numbers: {
    id: "memorize_numbers",
    category: "preparedness",
    title: "Memorize 3 phone numbers",
    detail: "Your partner or closest family member, one parent, one close friend. Write them on a card in your wallet too. If your phone dies, you have a path back.",
    effort: "15 min",
    impact: "foundational",
  },
  emergency_contact_work: {
    id: "emergency_contact_work",
    category: "preparedness",
    title: "Update emergency contact at work, doctor, and insurance",
    detail: "Most people last updated these in college. Login to your HR portal, your doctor's patient portal, and your insurance app. Verify each emergency contact is current.",
    effort: "30 min",
    impact: "high",
  },
  password_manager: {
    id: "password_manager",
    category: "digital",
    title: "Install a password manager and import existing passwords",
    detail: "Bitwarden is free, 1Password is $3/mo. Both have one-click import from Chrome/Safari saved passwords. Set a strong master password you can remember and write it down somewhere safe (NOT on your phone).",
    effort: "30 min",
    impact: "foundational",
  },
  enable_2fa_email: {
    id: "enable_2fa_email",
    category: "digital",
    title: "Turn on 2FA for your primary email",
    detail: "Email is the master key - bank resets and account recoveries route through it. Use an authenticator app (Google Authenticator, Authy) instead of SMS. Save backup codes in your password manager.",
    effort: "15 min",
    impact: "foundational",
  },
  enable_2fa_bank: {
    id: "enable_2fa_bank",
    category: "digital",
    title: "Turn on 2FA for your bank, brokerage, and crypto",
    detail: "Anywhere your money lives. If your bank only offers SMS 2FA, that's better than nothing - turn it on anyway.",
    effort: "30 min",
    impact: "high",
  },
  change_top_passwords: {
    id: "change_top_passwords",
    category: "digital",
    title: "Change passwords on your 5 most critical accounts",
    detail: "Email, primary bank, brokerage/retirement, phone carrier, and main social media. Use the password manager to generate unique passwords for each. Save them.",
    effort: "30 min",
    impact: "high",
  },
  cloud_backup: {
    id: "cloud_backup",
    category: "digital",
    title: "Turn on automatic photo + file backup",
    detail: "Photos: iCloud (50GB for $1/mo) or Google Photos (15GB free). Computer: Backblaze ($7/mo, unlimited) or built-in iCloud Drive / OneDrive. Test it actually works by accessing a file from another device.",
    effort: "30 min",
    impact: "medium",
  },
  hysa: {
    id: "hysa",
    category: "financial",
    title: "Open a high-yield savings account",
    detail: "Marcus, Ally, SoFi, or Capital One 360 all offer 4%+ APY. Keep it at a different bank than your checking - friction is the feature. Set up auto-transfer from checking the day after payday.",
    effort: "30 min",
    impact: "foundational",
  },
  set_auto_transfer: {
    id: "set_auto_transfer",
    category: "financial",
    title: "Automate a recurring transfer to savings",
    detail: "Even $25/week ($1,300/year) builds the habit. Schedule it for the day after payday so you never see the money. Increase by $25/mo until it stings, then back off one notch.",
    effort: "5 min",
    impact: "high",
  },
  audit_subscriptions: {
    id: "audit_subscriptions",
    category: "financial",
    title: "Audit your recurring subscriptions",
    detail: "Open your bank app. Filter to recurring charges. Cancel anything you haven't actively used in 30 days. Most people find $50-150/mo of forgotten subscriptions.",
    effort: "1 hour",
    impact: "high",
  },
  capture_401k_match: {
    id: "capture_401k_match",
    category: "financial",
    title: "Capture your full 401(k) employer match",
    detail: "Login to your benefits portal. Find the contribution percent. If it's below your employer's match maximum (typically 4-6%), increase it to at least the match. This is free money. Pick a target-date fund if you don't know what to invest in.",
    effort: "30 min",
    impact: "foundational",
  },
  check_credit_score: {
    id: "check_credit_score",
    category: "housing",
    title: "Check your credit score",
    detail: "annualcreditreport.com gives you one free report per year from each of the three bureaus. Or use Credit Karma for ongoing monitoring. Save your score so you have a baseline.",
    effort: "15 min",
    impact: "high",
  },
  basic_will: {
    id: "basic_will",
    category: "legal",
    title: "Create a basic will online",
    detail: "FreeWill is free. Trust & Will is $69. LegalZoom is around $89. The free option is fine for simple estates. You'll designate beneficiaries and (if applicable) a guardian for minor children.",
    effort: "1 hour",
    impact: "foundational",
  },
  beneficiary_audit: {
    id: "beneficiary_audit",
    category: "legal",
    title: "Audit beneficiaries on retirement and insurance accounts",
    detail: "These OVERRIDE your will. Login to each retirement account (401k, IRA), life insurance policy, and any payable-on-death bank account. Verify named beneficiaries match your current intentions.",
    effort: "1 hour",
    impact: "high",
  },
  healthcare_directive: {
    id: "healthcare_directive",
    category: "legal",
    title: "Set up a healthcare directive and power of attorney",
    detail: "What medical decisions you want made if you can't make them. Most online will services include this. Print it, sign it, and give a copy to one trusted person.",
    effort: "1 hour",
    impact: "high",
  },
  document_inventory: {
    id: "document_inventory",
    category: "legal",
    title: "Make a 'where everything lives' document",
    detail: "List your bank accounts, retirement accounts, insurance policies, and where your important documents are stored. NOT passwords - just locations and account numbers. Share location with one trusted person.",
    effort: "1 hour",
    impact: "high",
  },
  schedule_physical: {
    id: "schedule_physical",
    category: "health",
    title: "Schedule an annual physical",
    detail: "Most insurance plans cover this 100%. If you haven't had one in over a year, the appointment can be 4-8 weeks out, which is why doing it NOW matters.",
    effort: "15 min",
    impact: "high",
  },
  insurance_summary: {
    id: "insurance_summary",
    category: "health",
    title: "Read your insurance plan's summary of benefits",
    detail: "Find your deductible, out-of-pocket max, and copay for primary care. Save these in your phone notes. Most surprise medical bills come from people not knowing these numbers.",
    effort: "30 min",
    impact: "medium",
  },
  movement_habit: {
    id: "movement_habit",
    category: "health",
    title: "Lock in 3x/week movement",
    detail: "Doesn't have to be a gym. 20-min walk counts. The point is consistency, not intensity. Schedule it on your calendar like a meeting and treat it that way.",
    effort: "ongoing",
    impact: "high",
  },
  resume_update: {
    id: "resume_update",
    category: "career",
    title: "Update your resume",
    detail: "Block one hour. Focus on last 2-3 roles. Replace 'responsible for X' with 'increased X by Y%'. Don't worry about design - content first.",
    effort: "1 hour",
    impact: "high",
  },
  linkedin_refresh: {
    id: "linkedin_refresh",
    category: "career",
    title: "Refresh your LinkedIn",
    detail: "Headline should reflect where you're going, not just where you are. New photo if yours is more than 2 years old. About section in first person. 'Open to work' visible to recruiters only if you're job hunting.",
    effort: "1 hour",
    impact: "medium",
  },
  network_reconnect: {
    id: "network_reconnect",
    category: "career",
    title: "Reach out to 3 former colleagues",
    detail: "Not to ask for anything. Just to reconnect. The script: 'Hey [name] - was thinking of you. How's [specific thing they were working on]? We should catch up.' That's it.",
    effort: "30 min",
    impact: "medium",
  },
  one_skill_course: {
    id: "one_skill_course",
    category: "career",
    title: "Start one skill-building course",
    detail: "Coursera (free in audit mode), YouTube tutorials, or LinkedIn Learning if your employer provides it. One topic. Two hours a week. Industries change fast and the people who keep up don't fall behind.",
    effort: "ongoing",
    impact: "medium",
  },
  renters_insurance: {
    id: "renters_insurance",
    category: "housing",
    title: "Get a renters insurance quote",
    detail: "Lemonade quotes in 90 seconds. Typically $12-25/mo. Covers theft, fire, water damage, even your laptop when you travel. Skip if you own.",
    effort: "15 min",
    impact: "medium",
  },
  lease_review: {
    id: "lease_review",
    category: "housing",
    title: "Re-read your lease or mortgage",
    detail: "Find: end date, renewal terms, early termination penalty, what's included (utilities, parking, gym). Set a calendar reminder 90 days before your lease ends.",
    effort: "30 min",
    impact: "medium",
  },
  one_text: {
    id: "one_text",
    category: "growth",
    title: "Text one person you care about",
    detail: "Not to ask for anything. Just to check in. Relationships atrophy without maintenance. Five-minute action with disproportionate return.",
    effort: "5 min",
    impact: "high",
  },
  three_year_direction: {
    id: "three_year_direction",
    category: "growth",
    title: "Write one sentence on your 3-year direction",
    detail: "Not a plan. Not a goal. Just a direction. Keep it somewhere you'll re-read it. Course corrections are cheap when you have a heading.",
    effort: "15 min",
    impact: "medium",
  },
  consider_therapy: {
    id: "consider_therapy",
    category: "growth",
    title: "Decide whether to start therapy",
    detail: "Not because something's wrong. Because high-functioning people use it as a tool. Many insurance plans cover it; out of pocket is $65-200/session. Try one session before deciding.",
    effort: "30 min",
    impact: "medium",
  },
};

export function buildRoadmap(result: ScoreResult): RoadmapPhase[] {
  // Pick action items based on which categories are weakest, but always include foundationals.
  const weakCats = new Set(
    [...result.categories]
      .sort((a, b) => a.score - b.score)
      .slice(0, 5)
      .map((c) => c.id)
  );
  const include = (id: keyof typeof LIB) => weakCats.has(LIB[id].category) || LIB[id].impact === "foundational";

  const phases: RoadmapPhase[] = [
    {
      id: "week-1",
      label: "Week 1",
      subtitle: "Quick wins. Under an hour total. Highest return per minute spent.",
      items: [LIB.ice_contact, LIB.password_manager, LIB.enable_2fa_email, LIB.one_text].filter(Boolean),
    },
    {
      id: "weeks-2-4",
      label: "Weeks 2–4",
      subtitle: "Lay the financial and security foundation.",
      items: [
        include("hysa") && LIB.hysa,
        include("set_auto_transfer") && LIB.set_auto_transfer,
        include("audit_subscriptions") && LIB.audit_subscriptions,
        include("capture_401k_match") && LIB.capture_401k_match,
        include("enable_2fa_bank") && LIB.enable_2fa_bank,
        include("change_top_passwords") && LIB.change_top_passwords,
        include("cloud_backup") && LIB.cloud_backup,
        include("emergency_contact_work") && LIB.emergency_contact_work,
        include("memorize_numbers") && LIB.memorize_numbers,
      ].filter(Boolean) as RoadmapItem[],
    },
    {
      id: "month-2",
      label: "Month 2",
      subtitle: "Legal protection, health, and the boring documentation.",
      items: [
        include("basic_will") && LIB.basic_will,
        include("beneficiary_audit") && LIB.beneficiary_audit,
        include("healthcare_directive") && LIB.healthcare_directive,
        include("document_inventory") && LIB.document_inventory,
        include("schedule_physical") && LIB.schedule_physical,
        include("insurance_summary") && LIB.insurance_summary,
        include("renters_insurance") && LIB.renters_insurance,
        include("check_credit_score") && LIB.check_credit_score,
      ].filter(Boolean) as RoadmapItem[],
    },
    {
      id: "month-3",
      label: "Month 3",
      subtitle: "Career, growth, and momentum that compounds long after the 90 days.",
      items: [
        include("resume_update") && LIB.resume_update,
        include("linkedin_refresh") && LIB.linkedin_refresh,
        include("network_reconnect") && LIB.network_reconnect,
        include("one_skill_course") && LIB.one_skill_course,
        include("lease_review") && LIB.lease_review,
        include("movement_habit") && LIB.movement_habit,
        include("three_year_direction") && LIB.three_year_direction,
        include("consider_therapy") && LIB.consider_therapy,
      ].filter(Boolean) as RoadmapItem[],
    },
  ];

  // Drop empty phases (rare, but possible).
  return phases.filter((p) => p.items.length > 0);
}

export function totalRoadmapItems(phases: RoadmapPhase[]): number {
  return phases.reduce((sum, p) => sum + p.items.length, 0);
}
