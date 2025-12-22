import { describe, it, expect } from "bun:test";
import Decimal from "decimal.js";
import { tokenizeFormula, parseFormula, assembleFormula } from "src/entry/internals";

function evaluate(formula: string, params: Record<string, unknown> = {}) {
  const tokens = tokenizeFormula(formula);
  const ast = parseFormula(tokens);
  const fn = assembleFormula(ast);
  return fn(params as any);
}

describe("assembler", () => {
  it("evaluates literals and operator precedence", () => {
    const res = evaluate("1 + 2 * 3");
    expect(res.equals(new Decimal(7))).toBe(true);
  });

  it("handles unary negate", () => {
    const res = evaluate("2--2");
    expect(res.equals(new Decimal(4))).toBe(true);
  });

  it("supports common operations", () => {
    expect(evaluate("1 + 1").toString()).toBe("2");
    expect(evaluate("1 - 1").toString()).toBe("0");
    expect(evaluate("1 * 2").toString()).toBe("2");
    expect(evaluate("2 / 2").toString()).toBe("1");
    expect(evaluate("2 % 2").toString()).toBe("0");
    expect(evaluate("2 ** 3").toString()).toBe("8");
  });

  it("supports parentheses", () => {
    expect(evaluate("(1 + 2) * 3").toString()).toBe("9");
  });

  it("supports variables of different primitive types", () => {
    expect(evaluate("x * 2", { x: 3 }).toString()).toBe("6");
    expect(evaluate("x + 1", { x: "4" }).toString()).toBe("5");
    expect(evaluate("x + 1", { x: 4n }).toString()).toBe("5");
  });

  it("calls Decimal static functions via function call nodes", () => {
    const res = evaluate("max(1, x, 3)", { x: 2 });
    expect(res.equals(new Decimal(3))).toBe(true);
  });

  it("throws on unknown functions", () => {
    expect(() => evaluate("foo(1)")).toThrow();
  });

  it("throws on undefined variables", () => {
    expect(() => evaluate("x + 1", {})).toThrow();
  });
});
