// Action plan content for each category
// This is the PAID product - detailed, specific, actionable guides

export interface ActionPlanItem {
  title: string;
  timeEstimate: string;
  difficulty: "easy" | "medium" | "involved";
  cost: string;
  steps: string[];
  tools: { name: string; url?: string; cost: string }[];
  whyNow: string;
}

export function getActionPlan(categoryId: string, score: number, age: number, savings: string, dependents: string): ActionPlanItem[] {
  const plans: ActionPlanItem[] = [];

  if (categoryId === "financial") {
    if (score < 40) {
      plans.push({
        title: "Build your emergency buffer",
        timeEstimate: "15 minutes to set up, then automatic",
        difficulty: "easy",
        cost: "Free to start",
        steps: [
          "Open a high-yield savings account separate from your checking (this is key, keeping it separate prevents you from dipping in)",
          "Set up an automatic transfer of whatever you can. Even $25/week adds up to $1,300 in a year",
          "Set your goal: one month of rent + bills first, then build to three months",
          "Don't touch this money unless it's a real emergency. Not a sale. Not a trip. An emergency.",
        ],
        tools: [
          { name: "Marcus by Goldman Sachs", cost: "Free, 4.4% APY" },
          { name: "Ally Bank", cost: "Free, 4.2% APY" },
          { name: "SoFi Savings", cost: "Free, 4.5% APY with direct deposit" },
        ],
        whyNow: savings === "Less than $1,000"
          ? "With under $1,000 saved, you're one car repair away from debt. This is the single highest impact thing you can do for your financial health right now."
          : "Building a buffer between you and a crisis is the foundation everything else is built on.",
      });
    }
    plans.push({
      title: "Start capturing free money from your employer",
      timeEstimate: "20 minutes",
      difficulty: "easy",
      cost: "Free (you're leaving money on the table if you're not doing this)",
      steps: [
        "Log into your company's benefits portal or HR system",
        "Find your 401K or retirement plan section",
        "Check if your employer offers a match (most do, typically 3-6% of your salary)",
        "If you're not contributing enough to get the FULL match, increase your contribution to at least the match percentage",
        "Choose a target-date fund closest to your expected retirement year if you're unsure what to invest in",
      ],
      tools: [
        { name: "Your company's HR/benefits portal", cost: "Free" },
        { name: "Fidelity / Vanguard / Schwab (common 401K providers)", cost: "Free to use" },
      ],
      whyNow: age < 30
        ? `At ${age}, every dollar you put in now has 35+ years to grow. $100/month starting now becomes roughly $180,000 by retirement. Waiting 5 years costs you about $50,000.`
        : "The employer match is a guaranteed 100% return on your money. No investment in history beats that.",
    });
  }

  if (categoryId === "digital") {
    if (score < 60) {
      plans.push({
        title: "Lock down your accounts in one afternoon",
        timeEstimate: "45 minutes total",
        difficulty: "easy",
        cost: "$0 to $3/month",
        steps: [
          "Install a password manager. Import your saved passwords from Chrome or Safari (both support one-click import)",
          "Change passwords on your 5 most critical accounts first: email, bank, social media, phone carrier, and any account with payment info",
          "Turn on two-factor authentication on every account that offers it. Start with email (that's the master key to everything else)",
          "Download an authenticator app instead of using text message codes (text messages can be intercepted)",
          "Check haveibeenpwned.com to see if your email has been in any data breaches",
        ],
        tools: [
          { name: "Bitwarden", cost: "Free" },
          { name: "1Password", cost: "$3/month" },
          { name: "Google Authenticator", cost: "Free" },
          { name: "Authy", cost: "Free" },
        ],
        whyNow: "The average cost of identity theft is $1,551 per victim. Setting up a password manager takes 20 minutes and prevents 99% of account compromises. This is the highest ROI 20 minutes of your year.",
      });
      plans.push({
        title: "Back up everything that matters",
        timeEstimate: "15 minutes",
        difficulty: "easy",
        cost: "$0 to $7/month",
        steps: [
          "Turn on iCloud Photos or Google Photos for automatic photo backup (free up to 15GB on Google, 5GB on iCloud)",
          "For your computer: set up automatic cloud backup with Backblaze ($7/month, unlimited storage)",
          "Identify your 5 most important documents (lease, insurance, tax returns, ID scans) and upload them to a secure cloud folder",
          "Test the backup by checking that you can access files from a different device",
        ],
        tools: [
          { name: "Google Photos", cost: "Free (15GB)" },
          { name: "iCloud", cost: "$1/month (50GB)" },
          { name: "Backblaze", cost: "$7/month (unlimited computer backup)" },
        ],
        whyNow: "If your phone and laptop both died right now, everything not backed up is gone forever. Photos, documents, contacts, work files. 15 minutes prevents that.",
      });
    }
  }

  if (categoryId === "legal") {
    if (score < 50) {
      plans.push({
        title: "Get your legal basics in place",
        timeEstimate: "30 minutes for a basic will, 1 hour for everything",
        difficulty: "medium",
        cost: "$0 to $150",
        steps: [
          "Create a basic will online. This takes 15-30 minutes and covers: who gets your assets, who handles your affairs, and if you have kids, who takes care of them",
          "Set up a healthcare directive (what medical decisions you want made if you can't make them yourself)",
          "Check your beneficiaries on your 401K, life insurance, and bank accounts. These override your will, so if they're wrong, your will doesn't matter",
          "Create a simple document listing all your accounts (bank, investment, insurance, subscriptions) and share the location with one trusted person",
        ],
        tools: [
          { name: "FreeWill", cost: "Free (basic will)" },
          { name: "Trust & Will", cost: "$69 (will) or $159 (trust)" },
          { name: "LegalZoom", cost: "$89+ (will)" },
        ],
        whyNow: dependents !== "No dependents" && dependents !== "Prefer not to say"
          ? `With ${dependents.toLowerCase()}, this isn't optional anymore. Without a will, a court decides custody and asset distribution. Your preferences don't matter legally until they're written down.`
          : "Without any legal documents, your family has to go through probate court to access your accounts or make medical decisions for you. That process takes months and costs thousands.",
      });
    }
  }

  if (categoryId === "health") {
    if (score < 50) {
      plans.push({
        title: "Understand what your insurance actually covers",
        timeEstimate: "10 minutes",
        difficulty: "easy",
        cost: "Free",
        steps: [
          "Find your insurance card or log into your insurance company's website/app",
          "Look up three numbers: your deductible (what you pay before insurance kicks in), your out-of-pocket maximum (the most you'll ever pay in a year), and your copay for a primary care visit",
          "Check if your plan covers an annual physical at no cost (most do under the ACA)",
          "Find out if you need a referral to see a specialist or if you can go directly",
          "Save these numbers in your phone notes so you have them when you need them",
        ],
        tools: [
          { name: "Your insurance company's website/app", cost: "Free" },
          { name: "Healthcare.gov (if you need to compare plans)", cost: "Free" },
        ],
        whyNow: "The #1 cause of bankruptcy in America is medical bills. Most of those bankruptcies happen to people who HAD insurance but didn't understand their coverage until the bill arrived.",
      });
    }
  }

  if (categoryId === "preparedness") {
    if (score < 50) {
      plans.push({
        title: "Set up your safety net",
        timeEstimate: "5 minutes",
        difficulty: "easy",
        cost: "Free",
        steps: [
          "Right now, memorize 3 phone numbers: your partner or closest family member, one parent, and one close friend. Write them on a card in your wallet too.",
          "Open your phone settings and set up an ICE (In Case of Emergency) contact that's accessible from your lock screen",
          "Update your emergency contact at work (most people still have a college roommate or ex listed)",
          "Update your emergency contact with your doctor's office and your insurance company",
          "Tell one person your daily routine well enough that they'd notice if something was wrong",
        ],
        tools: [],
        whyNow: "This takes 5 minutes and it's the kind of thing you'll never think about until it matters more than anything else on this list.",
      });
    }
  }

  if (categoryId === "housing") {
    if (score < 50) {
      plans.push({
        title: "Know your housing situation inside and out",
        timeEstimate: "30 minutes",
        difficulty: "easy",
        cost: "Free",
        steps: [
          "Pull out your lease or mortgage document and find: your end date, what happens if you don't renew, any penalties for early termination, and what maintenance your landlord is responsible for",
          "Set a calendar reminder 90 days before your lease ends. This gives you time to negotiate or move without pressure.",
          "Check your credit score for free at annualcreditreport.com. You're entitled to one free report per year from each of the three bureaus.",
          "If you rent and don't have renters insurance, get a quote today. It's typically $12-25/month and covers everything you own against theft, fire, and water damage.",
        ],
        tools: [
          { name: "AnnualCreditReport.com", cost: "Free (1 per year per bureau)" },
          { name: "Credit Karma", cost: "Free (ongoing monitoring)" },
          { name: "Lemonade (renters insurance)", cost: "$5-25/month" },
        ],
        whyNow: "Your housing is your biggest expense. Not understanding your lease terms is like paying the biggest bill of your life without reading the fine print.",
      });
    }
  }

  if (categoryId === "career") {
    if (score < 50) {
      plans.push({
        title: "Get job-ready even if you're not looking",
        timeEstimate: "1-2 hours",
        difficulty: "medium",
        cost: "Free",
        steps: [
          "Block 1 hour this week to update your resume. Focus on your last 2-3 roles. Use specific numbers: 'increased X by Y%' not 'responsible for X'",
          "Update your LinkedIn headline to reflect where you're going, not just where you are",
          "Identify one skill that's in demand in your field right now and start a free course on it (Coursera, YouTube, LinkedIn Learning if your company provides it)",
          "Reach out to 3 people you've worked with in the past. Not to ask for anything. Just to reconnect. This is your safety net if you ever need it.",
        ],
        tools: [
          { name: "Coursera (free courses)", cost: "Free (audit mode)" },
          { name: "LinkedIn Learning", cost: "Often free through employers" },
          { name: "Google Career Certificates", cost: "$49/month" },
        ],
        whyNow: `The average job search takes 5 months. If you need to find work unexpectedly at ${age}, having an updated resume and active network cuts that in half.`,
      });
    }
  }

  if (categoryId === "growth") {
    if (score < 50) {
      plans.push({
        title: "Build the foundation everything else rests on",
        timeEstimate: "Ongoing, starts with 10 minutes",
        difficulty: "easy",
        cost: "Free",
        steps: [
          "Text or call one person you care about this week. Not to ask for anything. Just to check in. Relationships atrophy without maintenance.",
          "Write down one sentence about where you want to be in 3 years. Not a plan. Not a goal. Just a direction. Keep it somewhere you'll see it.",
          "Choose one thing you've been putting off and spend 30 minutes on it this week. Just 30 minutes. The hardest part is starting.",
          "If you're feeling stuck or overwhelmed, consider talking to someone. Therapy isn't a last resort. It's a tool that most high-performing people use regularly.",
        ],
        tools: [
          { name: "BetterHelp (online therapy)", cost: "$65-100/week" },
          { name: "Talkspace", cost: "$65-100/week" },
          { name: "Your insurance (many plans cover therapy)", cost: "Copay only" },
        ],
        whyNow: "Loneliness has the same health impact as smoking 15 cigarettes a day. Connection, direction, and growth aren't soft skills. They're the foundation everything else is built on.",
      });
    }
  }

  return plans;
}