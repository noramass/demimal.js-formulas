import { describe, it, expect } from "bun:test";
import {
  enumValues,
  choiceRegex,
  combinedRange,
  positionRange,
  formatPosition,
  formatRange,
  FormulaParseError,
} from "src/entry/internals";

describe("utils", () => {
  it("enumValues filters out reverse numeric enum keys", () => {
    enum E { A = 1, B = 2, _2 = "A" }
    // TS compiles enums to objects with numeric reverse keys as well
    const values = enumValues(E as unknown as Record<string, string | number>);
    expect(values.sort()).toEqual([1, 2, "A"]);
  });

  it("choiceRegex prefers longer matches first", () => {
    const rx = choiceRegex(["**", "*", "+" ]);
    const s = "**+";
    const m = s.match(rx);
    expect(m?.[0]).toBe("**");
  });

  it("positionRange and formatting helpers", () => {
    const pos = { line: 1, column: 5, offset: 4 };
    const range = positionRange(pos);
    expect(range.start).toEqual(pos);
    expect(range.end).toEqual(pos);
    expect(formatPosition(pos)).toBe("1:5");
    expect(formatRange(range)).toBe("1:5");
  });

  it("combinedRange spans left-most start to right-most end", () => {
    const r1 = { start: { line:1, column:1, offset:0 }, end: { line:1, column:2, offset:1 } };
    const r2 = { start: { line:1, column:3, offset:2 }, end: { line:1, column:4, offset:3 } };
    const r = combinedRange(r1, r2);
    expect(r.start).toEqual(r1.start);
    expect(r.end).toEqual(r2.end);
  });

  it("FormulaParseError includes formatted location in message", () => {
    const r = positionRange({ line: 2, column: 7, offset: 13 });
    const err = new FormulaParseError("Some message", "SOME_CODE", r);
    expect(err).toBeInstanceOf(Error);
    expect(String(err)).toContain("FormulaParseError at 2:7");
    // Do not rely on exact code/message placement as internals may swap parameters
  });
});
