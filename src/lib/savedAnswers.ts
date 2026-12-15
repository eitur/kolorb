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

/** The few Storage methods we use. Lets tests pass a fake instead of a browser. */
type StorageLike = Pick<Storage, "getItem" | "setItem">;

/**
 * Storage is looked up lazily, inside the try/catch below, because merely
 * touching `window.sessionStorage` can throw (for example when the browser is
 * set to block all site data).
 */
type GetStorage = () => StorageLike;
const getSessionStorage: GetStorage = () => window.sessionStorage;

/**
 * Reads the saved answers. If storage is unavailable or fails for any
 * reason, the quiz simply starts with no saved answers instead of crashing.
 */
export function loadSavedAnswers(
  getStorage: GetStorage = getSessionStorage,
  questions: Question[] = QUESTIONS,
): Answers {
  try {
    return parseSavedAnswers(getStorage().getItem(ANSWERS_STORAGE_KEY), questions);
  } catch {
    return {};
  }
}

/** Saves the answers. Failing to save is not an error the user can act on. */
export function saveAnswers(
  answers: Answers,
  getStorage: GetStorage = getSessionStorage,
): void {
  try {
    getStorage().setItem(ANSWERS_STORAGE_KEY, JSON.stringify(answers));
  } catch {
    // Storage is blocked or full. The quiz still works; the answers just are
    // not kept across a page refresh.
  }
}
