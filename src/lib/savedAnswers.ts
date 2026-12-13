import { z } from "zod";
import { QUESTIONS } from "@/data/questions";
import type { Answers, Question } from "@/data/types";

export const ANSWERS_STORAGE_KEY = "kolorb-answers";

const storedAnswersSchema = z.record(z.string(), z.string());

/**
 * Turns the raw text found in sessionStorage back into answers.
 * Whatever is in storage could be missing, hand-edited, or from an older
 * version of the quiz, so this never trusts it: anything that is not a
 * known question with one of its real option ids is dropped.
 */
export function parseSavedAnswers(
  raw: string | null,
  questions: Question[] = QUESTIONS,
): Answers {
  if (raw === null) return {};

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return {};
  }

  const parsed = storedAnswersSchema.safeParse(json);
  if (!parsed.success) return {};

  const answers: Answers = {};
  for (const question of questions) {
    const optionId = parsed.data[question.id];
    if (
      optionId !== undefined &&
      question.options.some((option) => option.id === optionId)
    ) {
      answers[question.id] = optionId;
    }
  }
  return answers;
}
