import { describe, it, expect } from "bun:test";
import { tokenizeFormula, FormulaTokenType } from "src/entry/internals";

describe("tokenizer", () => {
  it("tokenizes numbers, identifiers, operators, parentheses, commas, and whitespace", () => {
    const tokens = tokenizeFormula("  (a1 + 2.5) ,b\n** 0x10");
    const types = tokens.map(t => t.type);
    expect(types).toEqual([
      FormulaTokenType.Whitespace,
      FormulaTokenType.ParenOpen,
      FormulaTokenType.Identifier,
      FormulaTokenType.Whitespace,
      FormulaTokenType.Operator,
      FormulaTokenType.Whitespace,
      FormulaTokenType.Number,
      FormulaTokenType.ParenClose,
      FormulaTokenType.Whitespace,
      FormulaTokenType.Comma,
      FormulaTokenType.Identifier,
      FormulaTokenType.Whitespace,
      FormulaTokenType.Operator,
      FormulaTokenType.Whitespace,
      FormulaTokenType.Number,
    ]);
  });

  it("throws on invalid characters", () => {
    expect(() => tokenizeFormula("$")).toThrow();
  });

  it("supports exponentiation operator (**)", () => {
    const tokens = tokenizeFormula("2**3");
    expect(tokens.find(t => t.type === FormulaTokenType.Operator)?.value).toBe("**");
  });
});
