export interface Answer {
  text: string;
  score: number;
  insightPercent?: number;
}

export interface Question {
  id: string;
  category: string;
  text: string;
  whyWeAsk?: string;
  answers: Answer[];
}

export const categories = [
  { id: "financial", name: "Money", label: "Financial Readiness", color: "#059669" },
  { id: "career", name: "Career", label: "Career Health", color: "#4338ca" },
  { id: "digital", name: "Security", label: "Digital Security", color: "#7c3aed" },
  { id: "legal", name: "Legal", label: "Legal & Protection", color: "#d97706" },
  { id: "health", name: "Health", label: "Health & Wellness", color: "#dc2626" },
  { id: "preparedness", name: "Safety", label: "Safety Net", color: "#ea580c" },
  { id: "housing", name: "Stability", label: "Housing & Stability", color: "#0891b2" },
  { id: "growth", name: "Direction", label: "Growth & Direction", color: "#65a30d" },
];

export const incomeRanges = [
  "Under $30K", "$30K-$50K", "$50K-$75K", "$75K-$100K", "$100K-$150K", "$150K+", "Prefer not to say",
];
export const savingsRanges = [
  "Less than $1,000", "$1K-$5K", "$5K-$15K", "$15K-$50K", "$50K-$100K", "$100K+", "Prefer not to say",
];
export const livingOptions = [
  "Renting alone", "Renting with roommates", "Living with family", "Own my home", "Other",
];
export const relationshipOptions = [
  "Single", "In a relationship", "Married or domestic partnership", "Prefer not to say",
];

export const dependentOptions = [
  "No dependents", "1 child", "2+ children", "Caring for a parent or relative", "Prefer not to say",
];

// 20 QUESTIONS: 3 for financial & digital (highest stakes), 2 for rest
// Each question measures a DIFFERENT facet of the category
// Scenario-based, deep, makes the person think

export const questions: Question[] = [
  // ── FINANCIAL (3 questions: emergency buffer, future investing, debt health) ──

  {
    id: "fin1",
    category: "financial",
    text: "If you lost your income tomorrow, how long could you cover your expenses without borrowing?",
    answers: [
      { text: "6+ months comfortably", score: 5, insightPercent: 18 },
      { text: "3 to 6 months", score: 4, insightPercent: 21 },
      { text: "A month or two at most", score: 2, insightPercent: 33 },
      { text: "I'd be in trouble within weeks", score: 0, insightPercent: 28 },
    ],
  },
  {
    id: "fin2",
    category: "financial",
    text: "Are you consistently putting money toward your future right now?",
    whyWeAsk: "Retirement accounts, investments, or any long-term savings. Even small amounts compound significantly over time.",
    answers: [
      { text: "Yes, consistently and strategically", score: 5, insightPercent: 20 },
      { text: "Some, but not as much as I should", score: 3, insightPercent: 34 },
      { text: "Barely, or just started recently", score: 1, insightPercent: 26 },
      { text: "Not yet", score: 0, insightPercent: 20 },
    ],
  },
  {
    id: "fin3",
    category: "financial",
    text: "How would you describe your relationship with debt right now?",
    answers: [
      { text: "No high-interest debt, or actively paying it down on schedule", score: 5, insightPercent: 30 },
      { text: "I have some but I have a plan to manage it", score: 3, insightPercent: 28 },
      { text: "It stresses me out and I'm not sure how to handle it", score: 1, insightPercent: 25 },
      { text: "I'm not even sure exactly what I owe", score: 0, insightPercent: 17 },
    ],
  },

  // ── CAREER (2 questions: market readiness, professional development) ──

  {
    id: "car1",
    category: "career",
    text: "If your company posted your exact role tomorrow, could your resume compete with the applicants?",
    answers: [
      { text: "Absolutely. It's current and sharp.", score: 5, insightPercent: 15 },
      { text: "Mostly. It needs some updates.", score: 3, insightPercent: 34 },
      { text: "It's pretty outdated honestly.", score: 1, insightPercent: 31 },
      { text: "I'd be starting from scratch.", score: 0, insightPercent: 20 },
    ],
  },
  {
    id: "car2",
    category: "career",
    text: "Could you name 5 people who would vouch for your work if you needed them to?",
    whyWeAsk: "Your professional network is your safety net. References, introductions, and opportunities flow through people who know your work.",
    answers: [
      { text: "Yes, easily. And they'd pick up the phone.", score: 5, insightPercent: 22 },
      { text: "3 or 4 people, probably.", score: 3, insightPercent: 36 },
      { text: "Maybe 1 or 2.", score: 1, insightPercent: 28 },
      { text: "I'm not sure anyone would.", score: 0, insightPercent: 14 },
    ],
  },

  // ── DIGITAL SECURITY (3 questions: access control, breach exposure, data protection) ──

  {
    id: "dig1",
    category: "digital",
    text: "If someone got into your email right now, how much of your life could they access?",
    whyWeAsk: "Your email is the master key. Bank resets, social media recovery, medical records. Most things route through email.",
    answers: [
      { text: "Not much. 2FA everywhere, recovery options locked down.", score: 5, insightPercent: 22 },
      { text: "Some things, but I could recover.", score: 3, insightPercent: 35 },
      { text: "It would be really bad.", score: 1, insightPercent: 28 },
      { text: "They'd have access to basically everything.", score: 0, insightPercent: 15 },
    ],
  },
  {
    id: "dig2",
    category: "digital",
    text: "How do you manage your passwords across all your accounts?",
    answers: [
      { text: "Password manager with unique passwords everywhere", score: 5, insightPercent: 26 },
      { text: "Password manager for some, memory for others", score: 3, insightPercent: 28 },
      { text: "I remember them or write them down somewhere", score: 1, insightPercent: 24 },
      { text: "I mostly reuse the same few passwords", score: 0, insightPercent: 22 },
    ],
  },
  {
    id: "dig3",
    category: "digital",
    text: "If your laptop and phone were both destroyed today, what would you lose permanently?",
    answers: [
      { text: "Nothing important. Everything backs up automatically.", score: 5, insightPercent: 25 },
      { text: "Some things, but the irreplaceable stuff is safe.", score: 3, insightPercent: 32 },
      { text: "A lot of photos, files, and documents.", score: 1, insightPercent: 27 },
      { text: "Years of irreplaceable memories and work.", score: 0, insightPercent: 16 },
    ],
  },

  // ── LEGAL & PROTECTION (2 questions: estate/will, document organization) ──

  {
    id: "leg1",
    category: "legal",
    text: "If something happened to you tonight, would the people you love know how to handle your accounts, assets, and wishes?",
    whyWeAsk: "This isn't about expecting the worst. It's about making sure the people you care about aren't left confused during an already hard time.",
    answers: [
      { text: "Yes. Everything is documented and someone I trust has access.", score: 5, insightPercent: 8 },
      { text: "Mostly. They could figure it out eventually.", score: 3, insightPercent: 22 },
      { text: "They'd struggle to find everything.", score: 1, insightPercent: 38 },
      { text: "They'd have no idea where to start.", score: 0, insightPercent: 32 },
    ],
  },
  {
    id: "leg2",
    category: "legal",
    text: "Could you locate your passport, birth certificate, insurance cards, and tax returns within 5 minutes?",
    answers: [
      { text: "Yes, they're organized in one place.", score: 5, insightPercent: 18 },
      { text: "Most of them. Might take a bit.", score: 3, insightPercent: 32 },
      { text: "They're scattered around somewhere.", score: 1, insightPercent: 30 },
      { text: "I'd have to seriously dig.", score: 0, insightPercent: 20 },
    ],
  },

  // ── HEALTH & WELLNESS (2 questions: medical awareness, insurance literacy) ──

  {
    id: "hea1",
    category: "health",
    text: "When was your last real medical checkup, not urgent care, a real physical?",
    answers: [
      { text: "Within the past year.", score: 5, insightPercent: 38 },
      { text: "1-2 years ago.", score: 3, insightPercent: 28 },
      { text: "3+ years ago.", score: 1, insightPercent: 20 },
      { text: "I honestly don't remember.", score: 0, insightPercent: 14 },
    ],
  },
  {
    id: "hea2",
    category: "health",
    text: "If you needed a $3,000 medical procedure tomorrow, would you know what you'd owe out of pocket?",
    whyWeAsk: "Most people don't understand their insurance plan until they need it. Knowing your deductible and out-of-pocket max can prevent financial surprises.",
    answers: [
      { text: "Yes. I understand my plan well.", score: 5, insightPercent: 19 },
      { text: "I could probably figure it out.", score: 3, insightPercent: 31 },
      { text: "I'd be guessing.", score: 1, insightPercent: 33 },
      { text: "No idea. Or I don't have insurance.", score: 0, insightPercent: 17 },
    ],
  },

  // ── HEALTH bonus: physical activity ──
  {
    id: "hea3",
    category: "health",
    text: "How consistently do you exercise or move your body?",
    answers: [
      { text: "3+ times a week, consistently.", score: 5, insightPercent: 24 },
      { text: "1-2 times a week, more or less.", score: 3, insightPercent: 30 },
      { text: "Occasionally. Not consistent.", score: 1, insightPercent: 28 },
      { text: "Rarely or never.", score: 0, insightPercent: 18 },
    ],
  },

  // ── CAREER bonus: skill currency ──
  {
    id: "car3",
    category: "career",
    text: "Have you actively developed a new professional skill in the past 12 months?",
    whyWeAsk: "Industries evolve fast. The skills that got you here may not be enough to keep you competitive. Even informal learning counts.",
    answers: [
      { text: "Yes, intentionally invested in growth.", score: 5, insightPercent: 22 },
      { text: "Some learning through work, informally.", score: 3, insightPercent: 34 },
      { text: "I've been meaning to.", score: 1, insightPercent: 28 },
      { text: "No.", score: 0, insightPercent: 16 },
    ],
  },

  // ── SAFETY NET / PREPAREDNESS (2 questions: contact resilience, emergency readiness) ──

  {
    id: "prep1",
    category: "preparedness",
    text: "If your phone was permanently gone right now, how many important phone numbers could you dial from memory?",
    answers: [
      { text: "5 or more.", score: 5, insightPercent: 11 },
      { text: "2 to 4.", score: 3, insightPercent: 27 },
      { text: "Maybe 1.", score: 1, insightPercent: 35 },
      { text: "Zero.", score: 0, insightPercent: 27 },
    ],
  },
  {
    id: "prep2",
    category: "preparedness",
    text: "Is your emergency contact information current at your job, your doctor's office, and on your phone?",
    answers: [
      { text: "Yes, all updated.", score: 5, insightPercent: 16 },
      { text: "Some places, not all.", score: 3, insightPercent: 30 },
      { text: "Probably outdated.", score: 1, insightPercent: 32 },
      { text: "I've never really set them up.", score: 0, insightPercent: 22 },
    ],
  },

  // ── HOUSING & STABILITY (2 questions: lease/mortgage knowledge, credit awareness) ──

  {
    id: "hou1",
    category: "housing",
    text: "How well do you actually know the terms of your lease or mortgage?",
    whyWeAsk: "This is your biggest recurring expense. Understanding renewal terms, penalties, and what's included can save you thousands.",
    answers: [
      { text: "Very well. I've read it thoroughly.", score: 5, insightPercent: 14 },
      { text: "The basics.", score: 3, insightPercent: 38 },
      { text: "I signed it but I've forgotten the details.", score: 1, insightPercent: 32 },
      { text: "I should probably look at it again.", score: 0, insightPercent: 16 },
    ],
  },
  {
    id: "hou2",
    category: "housing",
    text: "Do you know your current credit score?",
    answers: [
      { text: "Yes. I monitor it regularly.", score: 5, insightPercent: 28 },
      { text: "I checked somewhat recently.", score: 3, insightPercent: 30 },
      { text: "It's been a while.", score: 1, insightPercent: 24 },
      { text: "No idea.", score: 0, insightPercent: 18 },
    ],
  },

  // ── GROWTH & DIRECTION (2 questions: support network, life direction) ──

  {
    id: "grow1",
    category: "growth",
    text: "Do you have at least one relationship where you can be completely honest about how you're really doing?",
    answers: [
      { text: "Yes, multiple people I fully trust.", score: 5, insightPercent: 28 },
      { text: "One person I can really talk to.", score: 3, insightPercent: 32 },
      { text: "Not really.", score: 1, insightPercent: 24 },
      { text: "I keep everything to myself.", score: 0, insightPercent: 16 },
    ],
  },
  {
    id: "grow2",
    category: "growth",
    text: "How confident are you in the direction your life is heading right now?",
    answers: [
      { text: "Very. I have a clear sense of where I'm going.", score: 5, insightPercent: 16 },
      { text: "Mostly confident. Some uncertainty.", score: 3, insightPercent: 38 },
      { text: "Honestly unsure about a lot of things.", score: 1, insightPercent: 29 },
      { text: "I feel pretty lost.", score: 0, insightPercent: 17 },
    ],
  },
];

// The hero question (Q1, shown inline on landing page)
export const heroQuestion = questions[0];

// Mid-flow insights (shown between question groups)
export const midFlowInsights = [
  { afterQuestion: 7, text: "Good progress.", subtext: "Your financial and career picture is forming. Next up: how protected your life is." },
  { afterQuestion: 13, text: "Almost there.", subtext: "Just a few more questions about your stability and direction." },
  { afterQuestion: 17, text: "Last few.", subtext: "Finishing up. Your full report is almost ready." },
];

// Benchmarks from Federal Reserve SCF, Pew Research, Gallup, CDC, CFPB
export const benchmarks: Record<string, Record<string, number>> = {
  "18-24": { financial: 22, career: 30, digital: 50, legal: 6, health: 48, preparedness: 18, housing: 26, growth: 58 },
  "25-29": { financial: 34, career: 46, digital: 54, legal: 10, health: 44, preparedness: 24, housing: 38, growth: 52 },
  "30-34": { financial: 44, career: 54, digital: 50, legal: 18, health: 42, preparedness: 30, housing: 50, growth: 46 },
  "35-44": { financial: 50, career: 58, digital: 44, legal: 30, health: 40, preparedness: 36, housing: 58, growth: 42 },
  "45+":   { financial: 55, career: 52, digital: 36, legal: 42, health: 46, preparedness: 40, housing: 64, growth: 38 },
};