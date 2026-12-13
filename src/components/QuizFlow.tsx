"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { QUESTIONS } from "@/data/questions";
import { scoreQuiz } from "@/lib/scoring";
import { ANSWERS_STORAGE_KEY, parseSavedAnswers } from "@/lib/savedAnswers";
import type { Answers } from "@/data/types";
import QuizResult from "./QuizResult";

const OPTION_IDS = ["a", "b", "c", "d"] as const;

export default function QuizFlow() {
  const t = useTranslations("Quiz");
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [hasLoadedSavedAnswers, setHasLoadedSavedAnswers] = useState(false);

  // Runs once, after the first paint in the browser: restore answers kept
  // across a page refresh. (sessionStorage does not exist on the server, so
  // this cannot happen while the page is first rendered.)
  useEffect(() => {
    // Intentional: this is a one-time sync from an external system
    // (browser storage) into React state, and it must happen after mount to
    // avoid a server/browser rendering mismatch.
    /* eslint-disable react-hooks/set-state-in-effect */
    setAnswers(parseSavedAnswers(sessionStorage.getItem(ANSWERS_STORAGE_KEY)));
    setHasLoadedSavedAnswers(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Save after every change, but only once the restore above has finished,
  // otherwise the initial empty answers would wipe what was saved.
  useEffect(() => {
    if (!hasLoadedSavedAnswers) return;
    sessionStorage.setItem(ANSWERS_STORAGE_KEY, JSON.stringify(answers));
  }, [answers, hasLoadedSavedAnswers]);

  const isFinished = stepIndex >= QUESTIONS.length;

  if (isFinished) {
    return (
      <QuizResult
        result={scoreQuiz(answers)}
        onRestart={() => {
          setAnswers({});
          setStepIndex(0);
        }}
      />
    );
  }

  const question = QUESTIONS[stepIndex];
  const selectedOptionId = answers[question.id];
  const isLastQuestion = stepIndex === QUESTIONS.length - 1;

  function selectOption(optionId: string) {
    setAnswers((previous) => ({ ...previous, [question.id]: optionId }));
  }

  function goBack() {
    setStepIndex((index) => Math.max(0, index - 1));
  }

  function goNext() {
    setStepIndex((index) => index + 1);
  }

  return (
    <div className="flex w-full max-w-md flex-1 flex-col gap-6 px-6 py-12">
      <p className="text-sm text-zinc-500">
        {t("progress", { current: stepIndex + 1, total: QUESTIONS.length })}
      </p>

      <h2 className="text-xl font-semibold tracking-tight">
        {t(`${question.id}.text`)}
      </h2>

      <div className="flex flex-col gap-3">
        {OPTION_IDS.map((optionId) => {
          const isSelected = selectedOptionId === optionId;
          return (
            <button
              key={optionId}
              type="button"
              onClick={() => selectOption(optionId)}
              className={`rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                isSelected
                  ? "border-zinc-900 bg-zinc-900 text-white"
                  : "border-zinc-200 hover:border-zinc-400"
              }`}
            >
              {t(`${question.id}.options.${optionId}`)}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={goBack}
          disabled={stepIndex === 0}
          className="text-sm font-medium text-zinc-500 disabled:opacity-0"
        >
          {t("back")}
        </button>

        <button
          type="button"
          onClick={goNext}
          disabled={!selectedOptionId}
          className="rounded-full bg-zinc-900 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isLastQuestion ? t("seeResult") : t("next")}
        </button>
      </div>
    </div>
  );
}
