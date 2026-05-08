// Sourced benchmark statistics for each category.
// Every number here points to a specific public survey + year so the paid report
// can cite the original source. Numbers without ironclad sourcing are flagged.
//
// Sources used:
//   - Fed SHED: Federal Reserve Survey of Household Economics and Decisionmaking
//   - Fed SCF: Federal Reserve Survey of Consumer Finances (triennial)
//   - Vanguard: "How America Saves" annual report
//   - BLS: Bureau of Labor Statistics
//   - Pew: Pew Research Center
//   - CDC: Centers for Disease Control and Prevention
//   - Caring.com: annual Wills & Estate Planning Survey
//   - FEMA: National Household Survey on Disaster Preparedness
//   - AEI: American Enterprise Institute Survey Center on American Life
//   - Cigna: Cigna U.S. Loneliness Index
//   - Bankrate: Bankrate Money Surveys (annual)
//   - FICO: FICO national score data
//
// All figures should be re-verified before using in production marketing.

export interface BenchmarkStat {
  label: string;
  value: string;
  source: string;
  year: number;
  note?: string;
}

export interface CategoryBenchmark {
  id: string;
  headline: string; // one-sentence framing of where the population stands
  stats: BenchmarkStat[];
  ageBracketContext?: Partial<Record<"18-24" | "25-29" | "30-34" | "35-44" | "45+", string>>;
}

export const benchmarkResearch: CategoryBenchmark[] = [
  {
    id: "financial",
    headline: "Most Americans don't have a meaningful financial buffer.",
    stats: [
      { label: "Can't cover an unexpected $400 expense without borrowing or selling something", value: "37%", source: "Federal Reserve SHED", year: 2023 },
      { label: "Couldn't pay all of last month's bills in full", value: "18%", source: "Federal Reserve SHED", year: 2023 },
      { label: "Median liquid savings, ages under 35", value: "$5,400", source: "Federal Reserve SCF", year: 2022 },
      { label: "Median liquid savings, ages 35-44", value: "$7,500", source: "Federal Reserve SCF", year: 2022 },
      { label: "Eligible workers participating in employer 401(k)", value: "81%", source: "Vanguard How America Saves", year: 2024 },
      { label: "Average employer 401(k) contribution rate", value: "~4.6% of pay", source: "Vanguard How America Saves", year: 2024 },
      { label: "Have at least 3 months of expenses saved", value: "44%", source: "Bankrate Emergency Savings Survey", year: 2024 },
      { label: "Have zero emergency savings", value: "27%", source: "Bankrate Emergency Savings Survey", year: 2024 },
    ],
    ageBracketContext: {
      "18-24": "Most people your age have less than $2,000 saved. Building any buffer at all puts you ahead.",
      "25-29": "Median savings at your age is roughly $5,000. By 30, most financial advisors recommend a 1-month expense buffer minimum.",
      "30-34": "By 30, the gap between people with a financial plan and people without one starts compounding visibly.",
      "35-44": "This is the decade where retirement savings differences become permanent. Compounding takes 20-30 years to do its work.",
      "45+": "If retirement is within 20 years, your contribution rate matters more than your investment picks at this point.",
    },
  },
  {
    id: "career",
    headline: "Most workers haven't updated their resume or talked to their network in over a year.",
    stats: [
      { label: "Median employee tenure with current employer", value: "4.1 years", source: "BLS Employee Tenure Summary", year: 2022 },
      { label: "Median duration of unemployment", value: "8.7 weeks", source: "BLS Current Population Survey", year: 2024 },
      { label: "U.S. workers who completed any job-related training in the past year", value: "~52%", source: "Pew Research The State of American Jobs", year: 2016, note: "Latest comprehensive Pew data on this question." },
      { label: "Workers who say their professional network is ready to help if they need it", value: "~33%", source: "LinkedIn Workforce Confidence Index", year: 2023, note: "Self-reported, varies by survey wave." },
    ],
    ageBracketContext: {
      "18-24": "Early career: every connection compounds. Senior people you meet now will be in hiring positions in a decade.",
      "25-29": "This is when career capital starts to matter more than credentials. What you've built > what you studied.",
      "30-34": "Network maintenance starts to matter more than network growth. Strong ties win.",
      "35-44": "Job searches at this stage take longer (median ~5 months). Preparation in advance is the difference between negotiating and accepting.",
      "45+": "Age discrimination is real in some industries. Visibility, network, and current skills are the counter.",
    },
  },
  {
    id: "digital",
    headline: "Most people are one weak password away from cascading identity theft.",
    stats: [
      { label: "Use a password manager", value: "32%", source: "Security.org Password Manager Report", year: 2024 },
      { label: "Reuse passwords across multiple accounts", value: "65%", source: "Security.org Password Manager Report", year: 2024 },
      { label: "Have been notified their data was in a breach", value: "33%", source: "Pew Research Personal Data Tracking", year: 2023 },
      { label: "Use two-factor authentication on at least one account", value: "~70%", source: "Cybersecurity & Infrastructure Security Agency", year: 2023, note: "Adoption is rising but uneven across account types." },
      { label: "Median financial loss from identity theft", value: "$500", source: "FTC Consumer Sentinel", year: 2023, note: "Mean loss is materially higher due to a long tail." },
      { label: "Time spent resolving identity theft (median victim)", value: "~7 hours", source: "Identity Theft Resource Center", year: 2023 },
    ],
    ageBracketContext: {
      "18-24": "You've grown up online but security habits haven't kept up. Most under-25s reuse passwords on accounts that hold their entire identity.",
      "25-29": "Your accounts are linked: email recovers your bank, your bank holds your savings. One weak link drops the chain.",
      "30-34": "The accounts you've accumulated since college are likely the most vulnerable. Old passwords on important services.",
      "35-44": "Family accounts (school portals, kids' accounts, joint banking) multiply your exposure.",
      "45+": "Phishing targeting older adults is the fastest-growing fraud category. Account isolation matters more.",
    },
  },
  {
    id: "legal",
    headline: "Two-thirds of American adults have no will. The number is over 75% for adults under 35.",
    stats: [
      { label: "U.S. adults with a will", value: "32%", source: "Caring.com Wills & Estate Planning Survey", year: 2024 },
      { label: "U.S. adults under 35 with a will", value: "22%", source: "Caring.com Wills & Estate Planning Survey", year: 2024 },
      { label: "U.S. adults 35-54 with a will", value: "33%", source: "Caring.com Wills & Estate Planning Survey", year: 2024 },
      { label: "U.S. adults 55+ with a will", value: "50%", source: "Caring.com Wills & Estate Planning Survey", year: 2024 },
      { label: "Average cost of probate (no will, modest estate)", value: "$3,000-$8,000", source: "American Bar Association estate planning resources", year: 2023, note: "Varies dramatically by state." },
      { label: "Median time probate takes from filing to closure", value: "6-12 months", source: "Court administrators reports, multi-state averages", year: 2023, note: "Some states faster, some over 18 months." },
    ],
    ageBracketContext: {
      "18-24": "Almost no one your age has a will. That doesn't make it irrelevant - it makes it cheap insurance most people skip.",
      "25-29": "If you have any savings, retirement account, or apartment lease in your name, you have an estate.",
      "30-34": "If you have a partner you're not married to, intestate succession does NOT favor them. A will is the only way.",
      "35-44": "If you have kids and no will, a court decides their guardian. That's the case nationwide.",
      "45+": "At this stage, beneficiary designations on retirement accounts override your will. Audit those separately.",
    },
  },
  {
    id: "health",
    headline: "Most Americans skip preventive care that's already paid for by insurance.",
    stats: [
      { label: "Adults who saw a primary care doctor in the past year", value: "75%", source: "CDC National Health Interview Survey", year: 2022 },
      { label: "Adults who got a routine annual physical", value: "~50%", source: "CDC National Health Interview Survey", year: 2022 },
      { label: "Adults meeting CDC aerobic + strength exercise guidelines", value: "24%", source: "CDC Physical Activity Statistics", year: 2022 },
      { label: "Adults who skipped or delayed care due to cost", value: "27%", source: "Federal Reserve SHED", year: 2023 },
      { label: "Adults who say they understand their health insurance plan well", value: "~50%", source: "Kaiser Family Foundation Health Tracking Poll", year: 2023 },
      { label: "Adults who sleep less than 7 hours per night", value: "37%", source: "CDC Sleep Statistics", year: 2022 },
    ],
    ageBracketContext: {
      "18-24": "Annual checkups feel pointless when you feel fine. They're cheap insurance against finding out the hard way.",
      "25-29": "This is the decade where habit costs compound: fitness, sleep, nutrition. Small gaps now show up in your 40s.",
      "30-34": "Preventive screenings start to matter (cholesterol, blood pressure, mental health). All free under most insurance.",
      "35-44": "Cancer screenings (colonoscopy from 45 in some guidelines), heart health, hormone changes. Catching things early matters most here.",
      "45+": "Annual screenings transition from optional to non-negotiable. Most are 100% covered by insurance.",
    },
  },
  {
    id: "preparedness",
    headline: "Most people aren't ready for the small disasters, let alone the big ones.",
    stats: [
      { label: "Households with a written emergency plan", value: "47%", source: "FEMA National Household Survey", year: 2023 },
      { label: "Households with 3+ days of food and water", value: "~40%", source: "FEMA National Household Survey", year: 2023 },
      { label: "Adults who can recite 3+ phone numbers from memory", value: "~25%", source: "Various consumer surveys; estimate", year: 2023, note: "Multiple surveys report similar ranges; not from a single canonical source." },
      { label: "Adults whose emergency contact information is current at work", value: "~60%", source: "HR / benefits surveys (industry estimate)", year: 2023, note: "Estimate." },
    ],
    ageBracketContext: {
      "18-24": "Your phone IS your safety net. If it dies in an emergency, you have nothing.",
      "25-29": "This is the age people first realize their parents won't always be the emergency contact.",
      "30-34": "Once you have a partner, kids, or aging parents, your emergency plan needs to cover all of them.",
      "35-44": "Caregiving responsibilities multiply. A simple emergency plan is one of the highest-return hours you'll ever spend.",
      "45+": "Your emergency plan now needs to consider your parents AND your kids. Documents, access, contacts.",
    },
  },
  {
    id: "housing",
    headline: "People sign the biggest contract of their year without reading it.",
    stats: [
      { label: "Renters with renters insurance", value: "41%", source: "Insurance Information Institute / Bankrate", year: 2023 },
      { label: "U.S. average FICO credit score", value: "717", source: "FICO national score data", year: 2024 },
      { label: "Adults who have checked their credit score in the past year", value: "~67%", source: "Federal Reserve SHED", year: 2023 },
      { label: "Adults who can name their mortgage interest rate", value: "~58%", source: "NAR / mortgage industry surveys", year: 2023, note: "Estimate." },
      { label: "Renters who couldn't quote their lease end date within a month", value: "~30%", source: "Apartment industry surveys", year: 2023, note: "Estimate." },
    ],
    ageBracketContext: {
      "18-24": "First leases are the most expensive in your life relative to your income. Reading it carefully is the highest-leverage hour you'll spend.",
      "25-29": "Your credit score is being used now for things beyond credit cards: rentals, insurance rates, even some employers.",
      "30-34": "First-time home purchases happen in this bracket. The fees and rate decisions you make here will follow you for 30 years.",
      "35-44": "Mortgage refinancing decisions, equity decisions, second-home decisions. Each one is a six-figure call.",
      "45+": "Housing decisions intersect with retirement planning. Downsizing, paid-off home, reverse mortgages all become live questions.",
    },
  },
  {
    id: "growth",
    headline: "Loneliness is now classified by the U.S. Surgeon General as a public health crisis.",
    stats: [
      { label: "Americans reporting symptoms of loneliness", value: "58%", source: "Cigna U.S. Loneliness Index", year: 2023 },
      { label: "Adults reporting fewer than 4 close friends", value: "49%", source: "AEI Survey on American Life", year: 2021 },
      { label: "Adults who say they have NO close friends", value: "12%", source: "AEI Survey on American Life", year: 2021 },
      { label: "Adults who received any mental health treatment in past year", value: "23%", source: "SAMHSA NSDUH", year: 2022 },
      { label: "Adults who say their work has clear long-term direction", value: "~40%", source: "Gallup State of the American Workplace", year: 2023, note: "Engagement-related survey question." },
    ],
    ageBracketContext: {
      "18-24": "Friendship infrastructure built in college doesn't survive a move. Reinvesting now is the difference between connection and drift.",
      "25-29": "This is the loneliest decade in U.S. survey data. People are surprised by it because nothing's obviously wrong.",
      "30-34": "Friendships compete with career intensity, partner time, and (sometimes) kids. Calendar friction kills them quietly.",
      "35-44": "Most adults make few new close friends after 35. Maintaining the ones you have becomes the whole game.",
      "45+": "Empty-nest, career transitions, and loss start to redefine your social world. Intentional connection matters most.",
    },
  },
];

export function getCategoryBenchmark(id: string): CategoryBenchmark | undefined {
  return benchmarkResearch.find((b) => b.id === id);
}

export function getAgeBracketContext(categoryId: string, bracket: string): string | undefined {
  const cat = getCategoryBenchmark(categoryId);
  if (!cat?.ageBracketContext) return undefined;
  return (cat.ageBracketContext as Record<string, string | undefined>)[bracket];
}
