export const SEASONS = ["spring", "summer", "autumn", "winter"] as const;

export type Season = (typeof SEASONS)[number];

export type SeasonScores = Record<Season, number>;

export interface AnswerOption {
  id: string;
  /**
   * How many points this option contributes to each season.
   * Most options vote for a single season, but the type allows an
   * option to split its vote (e.g. { spring: 1, autumn: 0.5 }) without
   * any change to the scoring function itself.
   */
  weights: Partial<SeasonScores>;
}

export interface Question {
  id: string;
  options: AnswerOption[];
}

/** answers[questionId] = optionId */
export type Answers = Record<string, string>;
