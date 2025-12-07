import { type FormulaToken, FormulaTokenType } from "../types/tokens.ts";
import { type FormulaPosition } from "../types/ranges.ts";
import { choiceRegex, enumValues, FormulaParseError, positionRange } from "./utils.ts";
import { BinaryOperator, UnaryOperator } from "../types/operators.ts";

const operators = [
  ...enumValues(BinaryOperator),
  ...enumValues(UnaryOperator),
];

const rxOperators = choiceRegex(operators);
const rxOperatorsFirstChar = choiceRegex(operators.map(op => op.charAt(0)!));

export function tokenizeFormula(formula: string): FormulaToken[] {
  const tokens: FormulaToken[] = [];
  let offset = 0, line = 1, column = 1;

  function push(type: FormulaTokenType, value: string) {
    // construct range and advance position
    const start: FormulaPosition = { line, column, offset };
    for (let i = 0; i < value.length; i++) {
      if (value[i] === "\n") { line++; column = 1; }
      else column++;
    }
    offset += value.length;
    const end:   FormulaPosition = { line, column, offset };

    tokens.push({ type, value, start, end } satisfies FormulaToken);
  }

  function error(code: string, message: string) {
    throw new FormulaParseError(message, code, positionRange({ line, column, offset }));
  }

  while(offset < formula.length) {
    const char = formula[offset]!;

    // whitespace
    if (/\s/.test(char)) {
      const whitespace = formula.slice(offset).match(/^\s+/)!; // always non-null, since \s matches
      push(FormulaTokenType.Whitespace, whitespace[0]);
      continue;
    }

    // number literals
    if (/[0-9]/.test(char) || char === '.' && /^\d/.test(formula[offset + 1] || '')) {
      const substr = formula.slice(offset);
      const binary  = substr.match(/^0b(?:[01]+(?:\.[01]*)?|\.[01]+)(?:p[+-]?\d+)?\b/i);
      const hex     = substr.match(/^0x(?:[0-9a-f]+(?:\.[0-9a-f]*)?|\.[0-9a-f]+)(?:p[+-]?\d+)?\b/i);
      const octal   = substr.match(/^0o(?:[0-7]+(?:\.[0-7]*)?|\.[0-7]+)(?:p[+-]?\d+)?\b/i);
      const decimal = substr.match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?\b/i);
      const match   = binary || hex || octal || decimal;
      if (!match) throw error(`Numbers must be declared in binary, hex, octal, or decimal notation. Please refer to the decimal.js documentation.`, 'INVALID_NUMBER_FORMAT');
      push(FormulaTokenType.Number, match[0]);
      continue;
    }

    // operators
    if (rxOperatorsFirstChar.test(char)) {
      const match = formula.slice(offset).match(rxOperators);
      if (!match) throw error(`Invalid operator: ${formula.slice(0).match(/^[^\s\w]+/)}`, 'INVALID_OPERATOR');
      push(FormulaTokenType.Operator, match[0]);
      continue;
    }

    // identifiers
    if (/[a-zA-Z_]/.test(char)) {
      const match = formula.slice(offset).match(/^[a-zA-Z_][a-zA-Z0-9_]*/)!;
      push(FormulaTokenType.Identifier, match[0]);
      continue;
    }

    // simple single symbol tokens
    if (char === "(") { push(FormulaTokenType.ParenOpen,  "("); continue; }
    if (char === ")") { push(FormulaTokenType.ParenClose, ")"); continue; }
    if (char === ",") { push(FormulaTokenType.Comma,      ","); continue; }

    throw error(`Unexpected character: ${char}`, 'INVALID_CHARACTER');
  }

  return tokens;
}
