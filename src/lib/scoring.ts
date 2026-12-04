import { SECONDARY_TYPE_MAX_GAP } from "@/data/config";
import { QUESTIONS } from "@/data/questions";
import { SEASONS, type Answers, type Question, type Season, type SeasonScores } from "@/data/types";

export interface ScoringResult {
  scores: SeasonScores;
  primary: Season;
  /** Present only when the 2nd-place season is within the configured gap. */
  secondary: Season | null;
}

/**
 * Sums each answered option's weights into per-season totals.
 * Unanswered or unknown question/option ids are skipped rather than
 * throwing — validating that the answer set is complete is the
 * caller's job (e.g. a zod schema at the form boundary), not this
 * function's. That keeps this function a pure, total function over
 * any partial answer set, which makes it easy to unit test.
 */
export function computeSeasonScores(
  answers: Answers,
  questions: Question[] = QUESTIONS,
): SeasonScores {
  const scores: SeasonScores = { spring: 0, summer: 0, autumn: 0, winter: 0 };

  for (const question of questions) {
    const selectedOptionId = answers[question.id];
    if (selectedOptionId === undefined) continue;

    const option = question.options.find((o) => o.id === selectedOptionId);
    if (!option) continue;

    for (const season of SEASONS) {
      scores[season] += option.weights[season] ?? 0;
    }
  }

  return scores;
}

/**
 * Picks the primary season (highest score) and, if close enough, a
 * secondary one. Ties are broken by SEASONS order (spring > summer >
 * autumn > winter) rather than randomly, so the same answers always
 * produce the same result.
 */
export function pickResult(
  scores: SeasonScores,
  maxGap: number = SECONDARY_TYPE_MAX_GAP,
): ScoringResult {
  const ranked = [...SEASONS].sort((a, b) => scores[b] - scores[a]);
  const [primary, runnerUp] = ranked;

  const gap = scores[primary] - scores[runnerUp];
  const secondary = scores[runnerUp] > 0 && gap <= maxGap ? runnerUp : null;

  return { scores, primary, secondary };
}

export function scoreQuiz(
  answers: Answers,
  questions: Question[] = QUESTIONS,
  maxGap: number = SECONDARY_TYPE_MAX_GAP,
): ScoringResult {
  return pickResult(computeSeasonScores(answers, questions), maxGap);
}
