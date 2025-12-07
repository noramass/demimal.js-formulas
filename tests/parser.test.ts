import { describe, it, expect } from "bun:test";
import {
  tokenizeFormula,
  parseFormula,
  FormulaNodeType,
  BinaryOperator,
  UnaryOperator,
} from "src/entry/internals";

function parse(input: string) {
  return parseFormula(tokenizeFormula(input));
}

describe("parser", () => {
  it("parses number literal", () => {
    const ast = parse("42");
    expect(ast.type).toBe(FormulaNodeType.Number);
  });

  it("parses identifier and unary negate", () => {
    const ast = parse("-x");
    expect(ast.type).toBe(FormulaNodeType.UnaryOperation);
    if (ast.type === FormulaNodeType.UnaryOperation) {
      expect(ast.operator).toBe(UnaryOperator.Negate);
      expect(ast.operand.type).toBe(FormulaNodeType.Identifier);
    }
  });

  it("respects operator precedence and associativity", () => {
    const ast = parse("1 + 2 * 3 ** 4");
    expect(ast.type).toBe(FormulaNodeType.BinaryOperation);
    if (ast.type === FormulaNodeType.BinaryOperation) {
      expect(ast.operator).toBe(BinaryOperator.Add);
      const right = ast.right;
      expect(right.type).toBe(FormulaNodeType.BinaryOperation);
      if (right.type === FormulaNodeType.BinaryOperation) {
        expect(right.operator).toBe(BinaryOperator.Multiply);
        const pow = right.right;
        expect(pow.type).toBe(FormulaNodeType.BinaryOperation);
        if (pow.type === FormulaNodeType.BinaryOperation) {
          expect(pow.operator).toBe(BinaryOperator.Exponentiate);
        }
      }
    }
  });

  it("parses parentheses expression node", () => {
    const ast = parse("(1 + 2)");
    expect(ast.type).toBe(FormulaNodeType.Expression);
    if (ast.type === FormulaNodeType.Expression) {
      expect(ast.parentheses).toBe(true);
      expect(ast.body.type).toBe(FormulaNodeType.BinaryOperation);
    }
  });

  it("parses function call with parameters", () => {
    const ast = parse("max(1, 2, 3)");
    expect(ast.type).toBe(FormulaNodeType.FunctionCall);
    if (ast.type === FormulaNodeType.FunctionCall) {
      expect(ast.identifier.value).toBe("max");
      expect(ast.parameters.length).toBe(3);
      expect(ast.parameters[0]!.type).toBe(FormulaNodeType.Number);
    }
  });

  it("throws on missing comma between arguments", () => {
    expect(() => parse("max(1 2)")).toThrow();
  });
});
