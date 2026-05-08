// Detailed insights and benchmarks for each category
// These provide the "report" feel -- real data, specific context, actionable next steps

export interface CategoryInsight {
  whatThisMeans: string;
  whyItMatters: string;
  benchmarkContext: string;
  actionSteps: string[];
  timeToFix: string;
  potentialCost: string;
}

export function getInsight(categoryId: string, score: number, peerAvg: number, ageBracket: string): CategoryInsight {
  const insights: Record<string, Record<string, CategoryInsight>> = {
    financial: {
      behind: {
        whatThisMeans: "You're less financially prepared than most people your age. This doesn't mean you're failing. It means you have specific gaps that, if addressed, would dramatically reduce your financial stress.",
        whyItMatters: "According to the Federal Reserve, 37% of Americans can't cover an unexpected $400 expense. Financial readiness isn't about being wealthy. It's about having a buffer between you and a crisis.",
        benchmarkContext: `The average person aged ${ageBracket} scores ${peerAvg} in this category. You scored ${score}. The gap is real but fixable. Most people improve 15-20 points within 90 days by focusing on the fundamentals.`,
        actionSteps: [
          "Open a high-yield savings account (Marcus by Goldman Sachs, Ally, or SoFi all offer 4%+ APY) and set up a $50/month auto-transfer. Don't touch it.",
          "Check if your employer offers a 401K match. If they do and you're not contributing enough to get the full match, you're leaving free money on the table. Even 1% more makes a difference.",
          "Log into your bank and list every recurring charge. Cancel anything you haven't actively used in 30 days. Apps like Rocket Money can help find hidden subscriptions.",
          "Check your credit score for free at annualcreditreport.com or through Credit Karma. Know your starting point before making any financial moves.",
        ],
        timeToFix: "Meaningful improvement in 30-90 days",
        potentialCost: "$0 to start. Just redirecting existing money.",
      },
      "on-track": {
        whatThisMeans: "You're roughly where most people your age are financially. You have some foundation but there's room to pull ahead.",
        whyItMatters: "Being average in financial readiness means you're one unexpected expense away from stress. Moving from average to ahead is often just 2-3 specific actions.",
        benchmarkContext: `You scored ${score}, close to the ${peerAvg} average for your age group (${ageBracket}). You're not behind, but you're also not protected against the unexpected.`,
        actionSteps: [
          "If your emergency fund is under 3 months of expenses, make building it your top priority.",
          "Increase your retirement contribution by 1%. You won't notice the paycheck difference.",
          "Review your insurance coverage. One gap in the wrong place can undo years of saving.",
        ],
        timeToFix: "2-3 small changes over the next month",
        potentialCost: "$0. Just optimization.",
      },
      ahead: {
        whatThisMeans: "You're more financially prepared than most people your age. Your savings habits, debt management, or retirement planning put you ahead of the curve.",
        whyItMatters: "Financial readiness compounds. Being ahead now means you're building a foundation that gets stronger every year.",
        benchmarkContext: `You scored ${score} versus the ${peerAvg} average for ages ${ageBracket}. You're in the top tier for your age group.`,
        actionSteps: [
          "Consider maxing out your retirement contributions if you haven't already.",
          "Look into additional investment vehicles (brokerage account, I-bonds, index funds).",
          "Make sure your emergency fund is in a high-yield savings account earning 4%+.",
        ],
        timeToFix: "You're in good shape. These are optimizations.",
        potentialCost: "Potential to earn more on what you already have.",
      },
    },
    career: {
      behind: {
        whatThisMeans: "Your professional readiness has gaps. This could mean your resume is outdated, your network is thin, or you haven't been investing in new skills.",
        whyItMatters: "The average job search takes 5 months. If you need to find work unexpectedly, your current readiness level would make that harder and longer than it needs to be.",
        benchmarkContext: `People aged ${ageBracket} average ${peerAvg} in career readiness. You scored ${score}. The gap usually comes from one or two specific areas, not everything.`,
        actionSteps: [
          "Update your resume this week. Even 30 minutes of edits makes a difference.",
          "Identify one skill that's in demand in your field and start a free course on it.",
          "Reach out to 3 former colleagues on LinkedIn. Not to ask for anything. Just to reconnect.",
          "Ask yourself: if my job disappeared tomorrow, who would I call first? Make sure that person knows you.",
        ],
        timeToFix: "Resume: 1 hour. Skill development: ongoing. Network: start this week.",
        potentialCost: "Free. Most courses and networking are free.",
      },
      "on-track": {
        whatThisMeans: "You're maintaining your career health but there's room to get ahead. Small investments in skills and network compound over time.",
        whyItMatters: "Career readiness isn't about your current job. It's about your ability to navigate change. The people who handle transitions well are the ones who prepared before they needed to.",
        benchmarkContext: `Your score of ${score} is near the ${peerAvg} average for ages ${ageBracket}. You're not at risk, but you're not positioned to leap either.`,
        actionSteps: [
          "Take one online course in the next 30 days. Even a weekend workshop counts.",
          "Update your LinkedIn headline to reflect where you're going, not just where you are.",
          "Schedule one coffee chat or virtual meeting with someone you admire in your field.",
        ],
        timeToFix: "Small weekly investments. 1-2 hours per week.",
        potentialCost: "Free to $50 for a course.",
      },
      ahead: {
        whatThisMeans: "Your career health is strong. Your skills are current, your network is active, and you'd be competitive in the job market tomorrow if needed.",
        whyItMatters: "Career readiness at your level means you have options. Options reduce stress and increase negotiating power.",
        benchmarkContext: `You scored ${score} against a ${peerAvg} average for your age group. You're ahead of most peers in career preparation.`,
        actionSteps: [
          "Consider mentoring someone junior. It strengthens your network and reputation.",
          "Start building something on the side. A portfolio project, a blog, a small product.",
          "Negotiate your next raise or promotion proactively, not reactively.",
        ],
        timeToFix: "You're positioned well. These are growth moves.",
        potentialCost: "Time investment only.",
      },
    },
    digital: {
      behind: {
        whatThisMeans: "Your digital life is vulnerable. Weak passwords, missing two-factor authentication, or lack of backups mean you're one breach away from serious disruption.",
        whyItMatters: "The average cost of identity theft is $1,551 per victim. 33% of Americans have experienced it. Digital security isn't paranoia. It's basic protection.",
        benchmarkContext: `The average person aged ${ageBracket} scores ${peerAvg} here. You scored ${score}. The good news: this is one of the fastest categories to improve.`,
        actionSteps: [
          "Install a password manager today. 1Password ($3/month) or Bitwarden (free) are the best options. Import your saved Chrome/Safari passwords in one click. Takes 20 minutes to set up.",
          "Turn on two-factor authentication for your email and bank accounts. Use an authenticator app (Google Authenticator or Authy) instead of SMS. This single step blocks 99% of account hacks.",
          "Set up automatic cloud backups. For photos: Google Photos (free 15GB) or iCloud ($1/month for 50GB). For files: Backblaze ($7/month, unlimited) backs up your entire computer.",
          "Check if your email has been exposed in a data breach at haveibeenpwned.com. If it has, change that password immediately and turn on 2FA.",
        ],
        timeToFix: "1-2 hours total. One afternoon.",
        potentialCost: "$0-$3/month for a password manager.",
      },
      "on-track": {
        whatThisMeans: "You have some digital protections in place but there are gaps. Partial security is better than none, but the gaps are where problems happen.",
        whyItMatters: "The weakest link in your security chain is the one that gets exploited. If you have 2FA on your bank but not your email, an attacker goes through email to reset your bank password.",
        benchmarkContext: `You scored ${score}, near the ${peerAvg} average for ages ${ageBracket}. Closing the remaining gaps is quick.`,
        actionSteps: [
          "Enable 2FA on every account that offers it, not just the ones you think are important.",
          "Set up automated cloud backups if you haven't already.",
          "Review your password manager. Are there still accounts using old or reused passwords?",
        ],
        timeToFix: "30-60 minutes to close remaining gaps.",
        potentialCost: "$0.",
      },
      ahead: {
        whatThisMeans: "Your digital security is solid. Unique passwords, two-factor authentication, and backups put you ahead of most people.",
        whyItMatters: "You've eliminated the most common attack vectors. Maintaining this is easy. The hard part is already done.",
        benchmarkContext: `You scored ${score} against a ${peerAvg} average. Your digital life is better protected than most.`,
        actionSteps: [
          "Consider a hardware security key (YubiKey) for your most critical accounts.",
          "Review who has access to your accounts annually. Remove old authorized apps.",
          "Set up a legacy contact on your Apple/Google account so someone can access it if needed.",
        ],
        timeToFix: "Maintenance only. Annual review.",
        potentialCost: "$25-50 for a hardware key if desired.",
      },
    },
    legal: {
      behind: {
        whatThisMeans: "If something happened to you, the people you care about would have a difficult time managing your affairs. Important documents may be missing or disorganized.",
        whyItMatters: "64% of Americans don't have a will. For young adults, the number is over 90%. This isn't about planning for death. It's about making sure the people you love aren't left scrambling.",
        benchmarkContext: `The average score for ages ${ageBracket} is ${peerAvg}. You scored ${score}. Most people your age are in a similar position. That doesn't make it OK. It makes it common.`,
        actionSteps: [
          "Create a basic will online at Trust & Will, LegalZoom, or FreeWill. Takes 15-30 minutes. Costs $0-$150.",
          "Make a simple document listing your bank accounts, insurance policies, and login information. Share it with one trusted person.",
          "Designate beneficiaries on your retirement accounts and insurance policies. Many people skip this and it causes enormous problems.",
          "Locate your passport, birth certificate, and social security card. Put them in one place.",
        ],
        timeToFix: "Will: 30 minutes. Document organization: 1-2 hours.",
        potentialCost: "$0-$150 for a basic will.",
      },
      "on-track": {
        whatThisMeans: "You have some legal foundations in place. There may be gaps in documentation or beneficiary designations.",
        whyItMatters: "Having a will is step one. Making sure it's current, your beneficiaries are correct, and someone knows where everything is. That's what makes it actually useful.",
        benchmarkContext: `Your score of ${score} is near the ${peerAvg} average for ages ${ageBracket}.`,
        actionSteps: [
          "Review your will and beneficiary designations annually, especially after major life changes.",
          "Make sure at least one person knows where your important documents are stored.",
          "Consider a healthcare directive and power of attorney if you don't have them.",
        ],
        timeToFix: "1 hour for a review.",
        potentialCost: "$0 for review. $50-$100 for additional documents.",
      },
      ahead: {
        whatThisMeans: "Your legal and administrative affairs are well organized. Your documents are accessible and your designated contacts could manage things if needed.",
        whyItMatters: "This level of preparation is rare for your age group and it protects everyone you care about.",
        benchmarkContext: `You scored ${score} versus a ${peerAvg} average. You're significantly more prepared than your peers.`,
        actionSteps: [
          "Schedule an annual review of all legal documents.",
          "Consider a living trust if your assets have grown significantly.",
          "Make sure your digital legacy is planned (password manager access, social media preferences).",
        ],
        timeToFix: "Annual maintenance only.",
        potentialCost: "$0 for review.",
      },
    },
    health: {
      behind: {
        whatThisMeans: "Your health and wellness habits or healthcare coverage have gaps that could affect you now or in the future.",
        whyItMatters: "Healthcare is the #1 financial concern for Americans in 2026. Understanding your coverage and maintaining basic health habits prevents both health crises and financial ones.",
        benchmarkContext: `The average score for ages ${ageBracket} is ${peerAvg}. You scored ${score}. This is one area where small consistent changes make the biggest difference over time.`,
        actionSteps: [
          "Schedule a checkup if you haven't had one in over a year. Many are fully covered by insurance.",
          "Spend 10 minutes reading your insurance plan's summary of benefits. Know your deductible, out-of-pocket max, and what's covered.",
          "Start with any physical activity, even 20 minutes of walking 3 times a week. Consistency matters more than intensity.",
          "If you don't have insurance, check healthcare.gov for marketplace options or Medicaid eligibility.",
        ],
        timeToFix: "Checkup: schedule today. Insurance review: 10 minutes. Exercise habit: 2-4 weeks to build.",
        potentialCost: "Checkup: usually $0 with insurance. Exercise: $0.",
      },
      "on-track": {
        whatThisMeans: "You're maintaining basic health habits and have some insurance literacy. There's room to be more proactive.",
        whyItMatters: "Preventive care catches problems early when they're cheaper and easier to treat. The ROI on a $0 annual checkup is enormous.",
        benchmarkContext: `You scored ${score}, near the ${peerAvg} average for ages ${ageBracket}.`,
        actionSteps: [
          "Make sure you're using all the preventive care your insurance covers at no cost.",
          "Build consistency in your exercise routine. Aim for 3+ times per week.",
          "Consider tracking one health metric (sleep, steps, or nutrition) for awareness.",
        ],
        timeToFix: "Ongoing habit building.",
        potentialCost: "$0.",
      },
      ahead: {
        whatThisMeans: "Your health habits are strong and you understand your healthcare coverage. This puts you in a strong position for both physical and financial health.",
        whyItMatters: "Health is the foundation everything else is built on. Maintaining it is the most valuable thing you can do.",
        benchmarkContext: `You scored ${score} against a ${peerAvg} average. Your health readiness is above your peers.`,
        actionSteps: [
          "Keep up your routine. Consistency over intensity.",
          "Consider additional screenings appropriate for your age and family history.",
          "Make sure your health information is accessible to someone you trust in case of emergency.",
        ],
        timeToFix: "Maintenance mode.",
        potentialCost: "$0.",
      },
    },
    preparedness: {
      behind: {
        whatThisMeans: "If an emergency happened right now, you'd face unnecessary confusion on top of the crisis itself. Your contacts, plans, and safety nets have gaps.",
        whyItMatters: "Emergencies don't give you prep time. The 5 minutes you spend updating emergency contacts today could be the most important 5 minutes of the year.",
        benchmarkContext: `Average for ages ${ageBracket}: ${peerAvg}. You scored ${score}. This is the easiest category to fix immediately.`,
        actionSteps: [
          "Memorize 3 phone numbers right now. Your partner, a parent, and one close friend.",
          "Update the emergency contact on your phone, at your job, and with your doctor.",
          "Set up an ICE (In Case of Emergency) contact in your phone that's accessible from the lock screen.",
        ],
        timeToFix: "5-10 minutes. Literally right now.",
        potentialCost: "$0.",
      },
      "on-track": {
        whatThisMeans: "You have some emergency preparation but there are gaps. Most people in your position have outdated contacts or incomplete plans.",
        whyItMatters: "Partial preparation is better than none, but the gaps are where things fall apart during a crisis.",
        benchmarkContext: `You scored ${score}, near the ${peerAvg} average for ages ${ageBracket}.`,
        actionSteps: [
          "Verify all your emergency contacts are current. Not just your phone. Work, insurance, and medical records too.",
          "Know where you'd go if you had to leave your home unexpectedly.",
          "Make sure someone you trust knows your daily routine well enough to know if something is wrong.",
        ],
        timeToFix: "15 minutes.",
        potentialCost: "$0.",
      },
      ahead: {
        whatThisMeans: "You're well prepared for emergencies. Your contacts are current, your plans exist, and the people around you know what to do.",
        whyItMatters: "Emergency preparedness is about peace of mind as much as practical readiness.",
        benchmarkContext: `You scored ${score} versus a ${peerAvg} average. You're better prepared than most.`,
        actionSteps: [
          "Review and update annually.",
          "Consider a 72-hour emergency kit if you don't have one.",
          "Make sure your emergency information is also accessible digitally, not just on paper.",
        ],
        timeToFix: "Annual review.",
        potentialCost: "$0-$50 for a basic kit.",
      },
    },
    housing: {
      behind: {
        whatThisMeans: "You may not fully understand your lease or mortgage terms, or your credit situation. This leaves you exposed to surprises.",
        whyItMatters: "Housing is most people's biggest expense. Not understanding your lease terms or credit score means you're making the biggest financial decision of your year with incomplete information.",
        benchmarkContext: `Average for ages ${ageBracket}: ${peerAvg}. You scored ${score}. Reading your lease and checking your credit takes under an hour total.`,
        actionSteps: [
          "Re-read your lease or mortgage terms this weekend. Focus on: end date, renewal terms, penalties, and what's included.",
          "Check your credit score for free at annualcreditreport.com. You're entitled to one free report per year from each bureau.",
          "If you rent and don't have renters insurance, get a quote. It's typically $12-$25/month and covers everything you own.",
        ],
        timeToFix: "Lease review: 30 minutes. Credit check: 15 minutes.",
        potentialCost: "$0 to review. $12-25/month for renters insurance.",
      },
      "on-track": {
        whatThisMeans: "You have a basic understanding of your housing situation and credit. There may be optimization opportunities.",
        whyItMatters: "Knowing your lease and credit well enough to negotiate and plan ahead saves real money.",
        benchmarkContext: `You scored ${score}, near the ${peerAvg} average for ages ${ageBracket}.`,
        actionSteps: [
          "Set a calendar reminder 90 days before your lease ends to research options.",
          "Monitor your credit score monthly (many banks offer this for free).",
          "Review your renters/homeowners insurance annually to make sure coverage matches your needs.",
        ],
        timeToFix: "Ongoing awareness.",
        potentialCost: "$0.",
      },
      ahead: {
        whatThisMeans: "You understand your housing terms and credit well. This puts you in a strong position for negotiation and future moves.",
        whyItMatters: "Housing literacy is financial literacy. You're making informed decisions about your biggest expense.",
        benchmarkContext: `You scored ${score} against a ${peerAvg} average. You're more informed than most.`,
        actionSteps: [
          "Consider if your current housing situation is optimized for your income and lifestyle.",
          "If your credit is strong, use it to negotiate better rates on future housing.",
          "Keep documenting your rental history and building your credit profile.",
        ],
        timeToFix: "Already optimized.",
        potentialCost: "$0.",
      },
    },
    growth: {
      behind: {
        whatThisMeans: "You may be feeling stuck, isolated, or unsure about your direction. These feelings are normal but they signal that something needs to change.",
        whyItMatters: "Personal growth isn't soft or optional. Loneliness has the same health impact as smoking 15 cigarettes a day. Having direction and support are foundational to everything else.",
        benchmarkContext: `Average for ages ${ageBracket}: ${peerAvg}. You scored ${score}. This category improves with one small commitment, not a complete life overhaul.`,
        actionSteps: [
          "Text or call one person you care about this week. Not to ask for anything. Just to connect.",
          "Choose one small thing you've been putting off and spend 30 minutes on it.",
          "Write down one sentence about where you want to be in 3 years. Not a plan. Just a direction.",
          "Consider whether you need someone to talk to. Therapy isn't a last resort. It's a tool.",
        ],
        timeToFix: "One small action this week. Direction emerges over weeks and months.",
        potentialCost: "$0 for most steps. Therapy: $0-$200/session depending on insurance.",
      },
      "on-track": {
        whatThisMeans: "You have some direction and support. There's room to be more intentional about growth and relationships.",
        whyItMatters: "Being intentional about growth turns it from something that happens to you into something you direct.",
        benchmarkContext: `You scored ${score}, near the ${peerAvg} average for ages ${ageBracket}.`,
        actionSteps: [
          "Set one specific learning goal for the next 3 months.",
          "Deepen one existing relationship by being more present and honest.",
          "Review your goals quarterly, not just annually.",
        ],
        timeToFix: "Ongoing intentional practice.",
        potentialCost: "$0.",
      },
      ahead: {
        whatThisMeans: "You have strong personal connections, active learning habits, and a clear sense of direction. This is rare and valuable.",
        whyItMatters: "Personal growth at this level creates resilience. When other areas of life get hard, your growth foundation absorbs the impact.",
        benchmarkContext: `You scored ${score} versus a ${peerAvg} average. You're ahead of your peers in the area that supports everything else.`,
        actionSteps: [
          "Consider paying it forward. Mentor someone. Teach what you know.",
          "Push into an area that makes you uncomfortable. Growth lives at the edge of comfort.",
          "Document your journey. Future you will want to see how far you've come.",
        ],
        timeToFix: "You're growing. Keep going.",
        potentialCost: "$0.",
      },
    },
  };

  const categoryInsights = insights[categoryId];
  if (!categoryInsights) {
    return {
      whatThisMeans: "",
      whyItMatters: "",
      benchmarkContext: "",
      actionSteps: [],
      timeToFix: "",
      potentialCost: "",
    };
  }

  let status: string;
  const diff = score - peerAvg;
  if (diff >= 10) status = "ahead";
  else if (diff >= -10) status = "on-track";
  else status = "behind";

  return categoryInsights[status] || categoryInsights["on-track"];
}