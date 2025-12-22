import { type Formula, type FormulaParameters } from "../types/functions.ts";
import {
  type FormulaBinaryOperationNode,
  type FormulaExpressionNode,
  type FormulaFunctionCallNode,
  type FormulaIdentifierNode,
  type FormulaNode,
  type FormulaNumberNode,
  type FormulaUnaryOperationNode,
  FormulaNodeType,
} from "../types/nodes.ts";
import { BinaryOperator, UnaryOperator } from "../types/operators.ts";
import Decimal from "decimal.js";
import { type FormulaRange } from "../types/ranges.ts";
import { FormulaParseError } from "./utils.ts";

export function assembleFormula<Params extends FormulaParameters = FormulaParameters>(node: FormulaNode): Formula<Params> {

  function error(range: FormulaRange, code: string, message: string) {
    return new FormulaParseError(message, code, range);
  }

  function visitNode(node: FormulaNode): string {
    switch (node.type) {
      case FormulaNodeType.Number:            return visitNumber(node);
      case FormulaNodeType.Identifier:        return visitIdentifier(node);
      case FormulaNodeType.UnaryOperation:    return visitUnaryOperation(node);
      case FormulaNodeType.BinaryOperation:   return visitBinaryOperation(node);
      case FormulaNodeType.Expression:        return visitExpression(node);
      case FormulaNodeType.FunctionCall:      return visitFunctionCall(node);
      default: throw error(node, 'INVALID_NODE_TYPE', `Invalid node type: ${(node as FormulaNode).type}`);
    }
  }

  function visitNumber(node: FormulaNumberNode): string {
    return `new Decimal(${node.value})`;
  }

  function visitIdentifier(node: FormulaIdentifierNode): string {
    return `new Decimal(params.${node.value})`;
  }

  function visitUnaryOperation(node: FormulaUnaryOperationNode): string {
    switch (node.operator) {
      case UnaryOperator.Plus:    return visitNode(node.operand);
      case UnaryOperator.Negate:  return `${visitNode(node.operand)}.negated()`;
      default: throw error(node, 'INVALID_UNARY_OPERATOR', `Invalid unary operator: ${node.operator}`);
    }
  }

  function visitBinaryOperation(node: FormulaBinaryOperationNode): string {
    switch (node.operator) {
      case BinaryOperator.Add:          return `${visitNode(node.left)}.plus(${visitNode(node.right)})`;
      case BinaryOperator.Subtract:     return `${visitNode(node.left)}.minus(${visitNode(node.right)})`;
      case BinaryOperator.Multiply:     return `${visitNode(node.left)}.times(${visitNode(node.right)})`;
      case BinaryOperator.Divide:       return `${visitNode(node.left)}.div(${visitNode(node.right)})`;
      case BinaryOperator.Modulo:       return `${visitNode(node.left)}.mod(${visitNode(node.right)})`;
      case BinaryOperator.Exponentiate: return `${visitNode(node.left)}.pow(${visitNode(node.right)})`;
      default: throw error(node, 'INVALID_BINARY_OPERATOR', `Invalid binary operator: ${node.operator}`);
    }
  }

  function visitExpression(node: FormulaExpressionNode): string {
    if (node.parentheses) return `(${visitNode(node.body)})`;
    else return visitNode(node.body);
  }

  function visitFunctionCall(node: FormulaFunctionCallNode): string {
    const name = node.identifier.value;
    switch (name) {
      // todo: special functions go here
      default: {// fall back to static decimal.js functions
        if (typeof Decimal[name as keyof typeof Decimal] !== "function") throw error(node.identifier, `Unknown function ${name}`, 'UNKNOWN_FUNCTION');
        return `Decimal.${name}(${node.parameters.map(visitNode).join(', ')})`;
      }
    }
  }

  // prevent global this, ensure Decimal is available in the generated function
  return new Function("Decimal", `return params => ${visitNode(node)};`).call(null, Decimal) as Formula<Params>;
}
