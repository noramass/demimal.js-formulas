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
import { type FormulaRange } from "../types/ranges.ts";
import { FormulaParseError } from "./utils.ts";
import Decimal from "decimal.js";
import { BinaryOperator, UnaryOperator } from "../types/operators.ts";


export function compileFormula<Params extends FormulaParameters>(node: FormulaNode): Formula<Params> {

  function error(range: FormulaRange, message: string, code: string) {
    return new FormulaParseError(message, code, range);
  }

  function visitNode(node: FormulaNode): Formula<Params> {
    switch (node.type) {
      case FormulaNodeType.Number:            return visitNumber(node);
      case FormulaNodeType.Identifier:        return visitIdentifier(node);
      case FormulaNodeType.UnaryOperation:    return visitUnaryOperation(node);
      case FormulaNodeType.BinaryOperation:   return visitBinaryOperation(node);
      case FormulaNodeType.Expression:        return visitExpression(node);
      case FormulaNodeType.FunctionCall:      return visitFunctionCall(node);
    }
  }

  function visitNumber(node: FormulaNumberNode) {
    return () => new Decimal(node.value);
  }

  function visitIdentifier(node: FormulaIdentifierNode) {
    return (variables: Params) => {
      if (typeof variables[node.value] === "undefined") throw error(node, `Variable ${node.value} is not defined`, 'UNDEFINED_VARIABLE');
      switch (typeof variables[node.value]) {
        case "undefined": throw error(node, `Variable ${node.value} is not defined`, 'UNDEFINED_VARIABLE');
        case "number":    return new Decimal(variables[node.value]!);
        case "string":    return new Decimal(variables[node.value]!);
        case "bigint":    return new Decimal(variables[node.value]!);
        default:          throw error(node, `Variable ${JSON.stringify(node.value)} is not a valid decimal.`, 'INVALID_VARIABLE_TYPE');
      }
    };
  }

  function visitUnaryOperation(node: FormulaUnaryOperationNode) {
    switch (node.operator) {
      case UnaryOperator.Plus:    return visitNode(node.operand);
      case UnaryOperator.Negate:  return (variables: Params) => visitNode(node.operand)(variables).negated();
    }
  }

  function visitBinaryOperation(node: FormulaBinaryOperationNode) {
    const { left, right, operator } = node;
    switch (operator) {
      case BinaryOperator.Add:          return (variables: Params) => visitNode(left)(variables).plus(visitNode(right)(variables));
      case BinaryOperator.Subtract:     return (variables: Params) => visitNode(left)(variables).minus(visitNode(right)(variables));
      case BinaryOperator.Multiply:     return (variables: Params) => visitNode(left)(variables).times(visitNode(right)(variables));
      case BinaryOperator.Divide:       return (variables: Params) => visitNode(left)(variables).div(visitNode(right)(variables));
      case BinaryOperator.Modulo:       return (variables: Params) => visitNode(left)(variables).mod(visitNode(right)(variables));
      case BinaryOperator.Exponentiate: return (variables: Params) => visitNode(left)(variables).pow(visitNode(right)(variables));
      default: throw error(node, `Unknown operator ${operator}`, 'UNKNOWN_OPERATOR');
    }
  }

  function visitExpression(node: FormulaExpressionNode) {
    return visitNode(node.body);
  }

  function visitFunctionCall(node: FormulaFunctionCallNode) {
    const name = node.identifier.value;
    switch (name) {
      // todo: special functions go here
      default: {// fall back to static decimal.js functions
        if (typeof Decimal[name as keyof typeof Decimal] !== "function") throw error(node.identifier, `Unknown function ${name}`, 'UNKNOWN_FUNCTION');
        const fn = (Decimal[name as keyof typeof Decimal] as (...args: unknown[]) => Decimal).bind(Decimal);
        return (variables: Params) => fn(...node.parameters.map(param => visitNode(param)(variables)));
      }
    }
  }

  return visitNode(node);
}
