import { BinaryOperator, UnaryOperator } from "../types/operators.ts";
import {
  type FormulaIdentifierToken,
  type FormulaNumberToken,
  type FormulaOperatorToken,
  type FormulaParenCloseToken,
  type FormulaParenOpenToken,
  type FormulaToken,
  FormulaTokenType,
} from "../types/tokens.ts";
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
import Decimal from "decimal.js";
import { combinedRange, FormulaParseError } from "./utils.ts";

const additiveOperators       = [BinaryOperator.Add, BinaryOperator.Subtract];
const multiplicativeOperators = [BinaryOperator.Multiply, BinaryOperator.Divide, BinaryOperator.Modulo];
const exponentiationOperators = [BinaryOperator.Exponentiate];

export function parseFormula(tokens: FormulaToken[]): FormulaNode {
  // ignore whitespace tokens
  tokens = tokens.filter(token => token.type !== FormulaTokenType.Whitespace);
  let position = 0;

  // utils

  function hasType(...types: FormulaTokenType[]) {
    return types.includes(tokens[position]!.type);
  }

  function peekType(...types: FormulaTokenType[]) {
    return types.includes(tokens[position + 1]?.type!);
  }

  function error(message: string, code: string, range?: FormulaRange) {
    return new FormulaParseError(message, code, range ?? combinedRange(tokens[position]!));
  }

  function consume<Type extends FormulaTokenType>(type: Type): FormulaToken & { type: Type } {
    if (!hasType(type)) throw error(`Expected token of type ${type}`, 'TOKEN_MISMATCH');
    return tokens[position++] as FormulaToken & { type: Type };
  }

  // parsing steps

  function parsePrimary(): FormulaNode {
    const tokenType = tokens[position]!.type;

    switch (tokenType) {
      case FormulaTokenType.Number:     return parseNumber();
      case FormulaTokenType.Identifier: return parseFunctionCallOrIdentifier();
      case FormulaTokenType.ParenOpen:  return parseExpression();
      case FormulaTokenType.Operator:   return parseUnaryOperation();
    }

    throw error(`Unexpected token: ${tokens[position]!.value}`, 'INVALID_TOKEN');
  }

  function parseNumber(): FormulaNumberNode {
    return createNumberNode(consume(FormulaTokenType.Number));
  }

  function parseIdentifier(): FormulaIdentifierNode {
    return createIdentifierNode(consume(FormulaTokenType.Identifier));
  }

  function parseFunctionCallOrIdentifier(): FormulaFunctionCallNode | FormulaIdentifierNode {
    if (peekType(FormulaTokenType.ParenOpen)) return parseFunctionCall();
    else return parseIdentifier();
  }

  function parseExpression(): FormulaNode {
    if (hasType(FormulaTokenType.ParenOpen)) {
      const opening = consume(FormulaTokenType.ParenOpen);
      const body = parseAdditiveOperation();
      const closing = consume(FormulaTokenType.ParenClose);
      return createParenthesisExpressionNode(opening, closing, body);
    } else return parseAdditiveOperation();
  }

  function parseFunctionCall(): FormulaFunctionCallNode {
    const identifier = parseIdentifier();
    consume(FormulaTokenType.ParenOpen);
    const params: FormulaNode[] = [];
    while (position < tokens.length) {
      params.push(parseExpression());
      if (hasType(FormulaTokenType.ParenClose)) break;
      if (!hasType(FormulaTokenType.Comma)) throw error(`Expected comma or closing parenthesis, got ${tokens[position + 1]?.type ?? "END_OF_FILE"}`, 'MISSING_COMMA_OR_PAREN');
      consume(FormulaTokenType.Comma);
    }
    const closing = consume(FormulaTokenType.ParenClose);
    return createFunctionCallNode(identifier, closing, params);
  }

  function parseUnaryOperation(): FormulaNode {
    const operator = consume(FormulaTokenType.Operator);
    const operand = parsePrimary();
    return createUnaryOperationNode(operator, operand);
  }

  function parseAdditiveOperation(): FormulaNode {
    let left = parseMultiplicativeOperation();
    while (position < tokens.length && hasType(FormulaTokenType.Operator) && additiveOperators.includes(tokens[position]!.value as BinaryOperator)) {
      const operator = consume(FormulaTokenType.Operator);
      const right = parseMultiplicativeOperation();
      left = createBinaryOperationNode(operator, left, right);
    }
    return left;
  }

  function parseMultiplicativeOperation(): FormulaNode {
    let left = parseExponentialOperation();
    while (position < tokens.length && hasType(FormulaTokenType.Operator) && multiplicativeOperators.includes(tokens[position]!.value as BinaryOperator)) {
      const operator = consume(FormulaTokenType.Operator);
      const right = parseExponentialOperation();
      left = createBinaryOperationNode(operator, left, right);
    }
    return left;
  }

  function parseExponentialOperation(): FormulaNode {
    let left = parsePrimary();
    // recurse due to right associativity
    if (position < tokens.length && hasType(FormulaTokenType.Operator) && exponentiationOperators.includes(tokens[position]!.value as BinaryOperator)) {
      const operator = consume(FormulaTokenType.Operator);
      const right = parseExponentialOperation();
      left = createBinaryOperationNode(operator, left, right);
    }
    return left;
  }

  const root = parseExpression();
  if (position !== tokens.length) throw error(`Unexpected token: ${tokens[position]!.value}`, 'INVALID_TOKEN');
  return root;
}

function createNumberNode(token: FormulaNumberToken): FormulaNumberNode {
  return createNode(FormulaNodeType.Number, token, {
    value: new Decimal(token.value)
  });
}

function createIdentifierNode(
  token: FormulaIdentifierToken
): FormulaIdentifierNode {
  return createNode(FormulaNodeType.Identifier, token, {
    value: token.value
  });
}

function createUnaryOperationNode(
  operator: FormulaOperatorToken,
  operand: FormulaNode
): FormulaUnaryOperationNode {
  return createNode(FormulaNodeType.UnaryOperation, combinedRange(operator, operand), {
    operator: operator.value as UnaryOperator,
    operand,
  });
}

function createBinaryOperationNode(
  operator: FormulaOperatorToken,
  left: FormulaNode,
  right: FormulaNode
): FormulaBinaryOperationNode {
  return createNode(FormulaNodeType.BinaryOperation, combinedRange(left, operator, right), {
    operator: operator.value as BinaryOperator,
    left, right,
  });
}

function createFunctionCallNode(
  identifier: FormulaIdentifierNode,
  closingParen: FormulaParenCloseToken,
  parameters: FormulaNode[]
): FormulaFunctionCallNode {
  return createNode(FormulaNodeType.FunctionCall, combinedRange(identifier, closingParen), {
    identifier, parameters,
  });
}

function createParenthesisExpressionNode(
  start: FormulaParenOpenToken,
  end: FormulaParenCloseToken,
  body: FormulaNode,
): FormulaExpressionNode {
  return createNode(FormulaNodeType.Expression, combinedRange(start, end), {
    body, parentheses: true,
  });
}

function createNode<Type extends FormulaNodeType>(
  type: Type,
  range: FormulaRange,
  values: Omit<FormulaNode, "type" | "start" | "end">,
): FormulaNode & { type: Type } {
  const { start, end } = range;
  return { type, start, end, ...values } as FormulaNode & { type: Type };
}
