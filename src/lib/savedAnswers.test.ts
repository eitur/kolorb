import { describe, expect, it } from "vitest";
import { parseSavedAnswers } from "./savedAnswers";

describe("parseSavedAnswers", () => {
  it("returns an empty set when nothing was saved", () => {
    expect(parseSavedAnswers(null)).toEqual({});
  });

  it("restores valid saved answers", () => {
    const raw = JSON.stringify({ q1: "a", q2: "d" });

    expect(parseSavedAnswers(raw)).toEqual({ q1: "a", q2: "d" });
  });

  it("returns an empty set for text that is not valid JSON", () => {
    expect(parseSavedAnswers("{not json")).toEqual({});
  });

  it("returns an empty set when the JSON is not an object of strings", () => {
    expect(parseSavedAnswers("5")).toEqual({});
    expect(parseSavedAnswers('"hello"')).toEqual({});
    expect(parseSavedAnswers('{"q1": 3}')).toEqual({});
  });

  it("drops questions that do not exist", () => {
    const raw = JSON.stringify({ q1: "a", q99: "a" });

    expect(parseSavedAnswers(raw)).toEqual({ q1: "a" });
  });

  it("drops options that do not exist for that question", () => {
    const raw = JSON.stringify({ q1: "z", q2: "b" });

    expect(parseSavedAnswers(raw)).toEqual({ q2: "b" });
  });
});
