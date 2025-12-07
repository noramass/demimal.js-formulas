import { describe, it, expect } from "bun:test";
import Decimal from "decimal.js";
import { tokenizeFormula, parseFormula, assembleFormula } from "src/entry/internals";

function assembleEval(formula: string) {
  const ast = parseFormula(tokenizeFormula(formula));
  return assembleFormula(ast);
}

describe("assembler", () => {
  it("uses Decimal static functions via function calls", () => {
    const fn = assembleEval("max(1, x, 3)");
    const res = fn({ x: 5 } as any);
    expect(res.equals(new Decimal(5))).toBe(true);
  });

  it("throws on unknown Decimal static function", () => {
    expect(() => assembleEval("foo(1)")).toThrow();
  });
});
