/**
 * How full the progress bar should be, as a percentage from 0 to 100.
 * `stepIndex` counts from 0. The question currently being answered counts as
 * progress, so the first of 10 questions already shows 10%.
 */
export function progressPercent(stepIndex: number, total: number): number {
  if (total <= 0) return 0;
  const percent = ((stepIndex + 1) / total) * 100;
  return Math.min(100, Math.max(0, percent));
}

/**
 * Whether picking an option should move on to the next question by itself.
 * The last question is excluded: the result page has no "back" button, so an
 * accidental tap there must not jump straight to the result.
 */
export function shouldAutoAdvance(stepIndex: number, total: number): boolean {
  return stepIndex < total - 1;
}
