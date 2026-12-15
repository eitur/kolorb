import { describe, expect, it } from "vitest";
import { progressPercent, shouldAutoAdvance } from "./quizProgress";

describe("progressPercent", () => {
  it("counts the question being answered, so the first question is already 10% of 10", () => {
    expect(progressPercent(0, 10)).toBe(10);
  });

  it("is halfway on the fifth question", () => {
    expect(progressPercent(4, 10)).toBe(50);
  });

  it("is full on the last question", () => {
    expect(progressPercent(9, 10)).toBe(100);
  });

  it("never goes above 100 (e.g. once the result page is showing)", () => {
    expect(progressPercent(10, 10)).toBe(100);
  });

  it("never goes below 0", () => {
    expect(progressPercent(-1, 10)).toBe(0);
  });

  it("returns 0 instead of dividing by zero when there are no questions", () => {
    expect(progressPercent(0, 0)).toBe(0);
  });
});

describe("shouldAutoAdvance", () => {
  it("advances on the first question", () => {
    expect(shouldAutoAdvance(0, 10)).toBe(true);
  });

  it("advances on the second to last question", () => {
    expect(shouldAutoAdvance(8, 10)).toBe(true);
  });

  it("does not advance on the last question, so the result is never shown by an accidental tap", () => {
    expect(shouldAutoAdvance(9, 10)).toBe(false);
  });
});
