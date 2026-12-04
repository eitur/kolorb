import { describe, expect, it } from "vitest";
import { computeSeasonScores, pickResult, scoreQuiz } from "./scoring";

describe("computeSeasonScores", () => {
  it("sums one point per question into the chosen season", () => {
    const answers = {
      q1: "a",
      q2: "a",
      q3: "a",
      q4: "a",
      q5: "a",
      q6: "a",
      q7: "a",
      q8: "a",
      q9: "a",
      q10: "a",
    };

    const scores = computeSeasonScores(answers);

    expect(scores).toEqual({ spring: 10, summer: 0, autumn: 0, winter: 0 });
  });

  it("ignores unanswered questions instead of throwing", () => {
    const scores = computeSeasonScores({ q1: "a" });

    expect(scores).toEqual({ spring: 1, summer: 0, autumn: 0, winter: 0 });
  });
});

describe("pickResult", () => {
  it("picks the only season with points as primary, with no secondary", () => {
    const result = pickResult({ spring: 10, summer: 0, autumn: 0, winter: 0 });

    expect(result.primary).toBe("spring");
    expect(result.secondary).toBeNull();
  });

  it("breaks an exact tie using SEASONS order (spring before summer)", () => {
    const result = pickResult({ spring: 5, summer: 5, autumn: 0, winter: 0 });

    expect(result.primary).toBe("spring");
    expect(result.secondary).toBe("summer");
  });

  it("shows a secondary type when the runner-up is within the max gap", () => {
    // gap is exactly 2, the configured threshold -> still shown ("<=", not "<")
    const result = pickResult(
      { spring: 5, summer: 3, autumn: 2, winter: 0 },
      2,
    );

    expect(result.primary).toBe("spring");
    expect(result.secondary).toBe("summer");
  });

  it("hides the secondary type once the gap exceeds the threshold", () => {
    // gap is 3, one point past the threshold -> no secondary
    const result = pickResult(
      { spring: 5, summer: 2, autumn: 2, winter: 1 },
      2,
    );

    expect(result.primary).toBe("spring");
    expect(result.secondary).toBeNull();
  });
});

describe("scoreQuiz", () => {
  it("wires computeSeasonScores and pickResult together end to end", () => {
    const answers = {
      q1: "a",
      q2: "a",
      q3: "a",
      q4: "a",
      q5: "a",
      q6: "b",
      q7: "b",
      q8: "b",
      q9: "c",
      q10: "c",
    };

    const result = scoreQuiz(answers);

    expect(result.scores).toEqual({ spring: 5, summer: 3, autumn: 2, winter: 0 });
    expect(result.primary).toBe("spring");
    expect(result.secondary).toBe("summer");
  });
});
