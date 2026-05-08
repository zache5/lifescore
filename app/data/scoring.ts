import { questions, categories, benchmarks } from "./questions";

export interface CategoryScore {
  id: string;
  name: string;
  label: string;
  color: string;
  score: number;
  peerAvg: number;
  diff: number;
  status: "ahead" | "on-track" | "behind";
  percentile: number; // "You scored higher than X% of people your age"
}

export interface ScoreResult {
  overall: number;
  peerOverall: number;
  overallPercentile: number;
  categories: CategoryScore[];
  topGaps: CategoryScore[];
  topStrengths: CategoryScore[];
  ageBracket: string;
  archetype: string; // Identity label like Spotify Wrapped
  archetypeDescription: string;
}

export function getAgeBracket(age: number): string {
  if (age < 25) return "18-24";
  if (age < 30) return "25-29";
  if (age < 35) return "30-34";
  if (age < 45) return "35-44";
  return "45+";
}

// Convert a score and peer average into an approximate percentile
function estimatePercentile(score: number, peerAvg: number): number {
  // Simple estimation: if you're at the average, you're at 50th percentile
  // Each point above/below shifts ~2 percentile points
  const diff = score - peerAvg;
  const percentile = Math.min(99, Math.max(1, 50 + diff * 1.5));
  return Math.round(percentile);
}

// Determine the user's "archetype" based on their score pattern
function getArchetype(cats: CategoryScore[]): { name: string; description: string } {
  const sorted = [...cats].sort((a, b) => b.score - a.score);
  const topTwo = sorted.slice(0, 2);
  const bottomTwo = sorted.slice(-2);
  const avgScore = cats.reduce((s, c) => s + c.score, 0) / cats.length;
  const aheadCount = cats.filter((c) => c.status === "ahead").length;
  const behindCount = cats.filter((c) => c.status === "behind").length;
  const range = sorted[0].score - sorted[sorted.length - 1].score;

  // Well-rounded high scorer (strong across the board)
  if (avgScore >= 70 && range < 30) {
    return {
      name: "The Grounded One",
      description: "Your life is well-organized across the board. You've built real infrastructure in the areas that matter. Most people your age haven't gotten this far. Your focus now is optimization, not survival.",
    };
  }

  // High overall but with spiky strengths
  if (avgScore >= 60 && range >= 30) {
    return {
      name: "The Specialist",
      description: "You've invested deeply in certain areas of your life and it shows. The gap between your strongest and weakest categories is worth noticing. Bringing your lower areas up would create a much more resilient foundation.",
    };
  }

  // Strong practical skills (financial + digital + housing) but weak on human side
  const practicalStrong = ["financial", "digital", "housing"].every(
    (id) => (cats.find((c) => c.id === id)?.score ?? 0) >= 50
  );
  const humanWeak = ["growth", "health"].some(
    (id) => (cats.find((c) => c.id === id)?.score ?? 100) < 35
  );
  if (practicalStrong && humanWeak) {
    return {
      name: "The Strategist",
      description: "You've built strong systems for the practical side of life. Money, security, stability are handled. The areas that need attention are more personal: health, relationships, and direction. The infrastructure is solid. Now it's about what you build on top of it.",
    };
  }

  // Strong on growth/career but weak on practical foundations
  const growthStrong = ["growth", "career"].every(
    (id) => (cats.find((c) => c.id === id)?.score ?? 0) >= 50
  );
  const foundationWeak = ["financial", "legal", "digital"].some(
    (id) => (cats.find((c) => c.id === id)?.score ?? 100) < 30
  );
  if (growthStrong && foundationWeak) {
    return {
      name: "The Dreamer",
      description: "You have vision and momentum. You know where you're going and you're actively working toward it. But some of the practical foundations haven't caught up yet. Legal, financial, and security gaps could slow you down if you don't address them. The good news: you have the drive to fix them fast.",
    };
  }

  // Middle of the road, mostly on-track
  if (avgScore >= 40 && behindCount <= 2) {
    return {
      name: "The Steady One",
      description: "You're in a solid position with a few specific areas that need attention. You're not behind overall, but there are gaps that could become problems if left unchecked. Targeted improvements in 1-2 areas would significantly strengthen your foundation.",
    };
  }

  // Lower scores but self-aware (took the assessment)
  if (avgScore >= 25) {
    return {
      name: "The Starter",
      description: "You're earlier in the process of building your life infrastructure than most. That's not a judgment. Most people never even assess where they stand. You just did, and now you have a clear map of what to focus on. Small actions in the right areas will compound quickly.",
    };
  }

  // Very early stage -- positive framing
  return {
    name: "The Clean Slate",
    description: "You have more room to grow than most, and that means every action you take from here will have an outsized impact. The fact that you're here means you're ready to start. Pick one area. Take one step. That's how it begins.",
  };
}

export function calculateScore(
  answers: Record<string, number>,
  age: number
): ScoreResult {
  const ageBracket = getAgeBracket(age);
  const peerData = benchmarks[ageBracket];

  const categoryScores: CategoryScore[] = categories.map((cat) => {
    const catQuestions = questions.filter((q) => q.category === cat.id);
    const maxPossible = catQuestions.length * 5;
    const actual = catQuestions.reduce((sum, q) => sum + (answers[q.id] ?? 0), 0);
    const scorePercent = maxPossible > 0 ? Math.round((actual / maxPossible) * 100) : 0;
    const peerAvg = peerData[cat.id] ?? 50;
    const diff = scorePercent - peerAvg;

    let status: "ahead" | "on-track" | "behind";
    if (diff >= 10) status = "ahead";
    else if (diff >= -10) status = "on-track";
    else status = "behind";

    return {
      id: cat.id,
      name: cat.name,
      label: cat.label,
      color: cat.color,
      score: scorePercent,
      peerAvg,
      diff,
      status,
      percentile: estimatePercentile(scorePercent, peerAvg),
    };
  });

  const overall = Math.round(
    categoryScores.reduce((sum, c) => sum + c.score, 0) / categoryScores.length
  );
  const peerOverall = Math.round(
    categoryScores.reduce((sum, c) => sum + c.peerAvg, 0) / categoryScores.length
  );

  const sorted = [...categoryScores].sort((a, b) => a.diff - b.diff);
  const topGaps = sorted.filter((c) => c.status === "behind").slice(0, 3);
  const topStrengths = sorted.filter((c) => c.status === "ahead").reverse().slice(0, 3);

  const archetype = getArchetype(categoryScores);

  return {
    overall,
    peerOverall,
    overallPercentile: estimatePercentile(overall, peerOverall),
    categories: categoryScores,
    topGaps,
    topStrengths,
    ageBracket,
    archetype: archetype.name,
    archetypeDescription: archetype.description,
  };
}

export function getScoreLabel(score: number): string {
  if (score >= 80) return "Exceptional";
  if (score >= 65) return "Strong foundation";
  if (score >= 50) return "Solid with room to grow";
  if (score >= 35) return "Getting started";
  return "Time to build";
}

export function getScoreColor(score: number): string {
  if (score >= 80) return "#059669";
  if (score >= 65) return "#65a30d";
  if (score >= 50) return "#d97706";
  if (score >= 35) return "#ea580c";
  return "#dc2626";
}