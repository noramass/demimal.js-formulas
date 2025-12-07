import type { FormulaRange } from './ranges.ts';

export enum FormulaTokenType {
  Number 			= "number",
  Operator 		= "operator",
  Identifier 	= "identifier",
  ParenOpen 	= "parenOpen",
  ParenClose 	= "parenClose",
  Comma 			= "comma",
  Whitespace 	= "whitespace",
}

export interface FormulaTokenBase extends FormulaRange {
  type: 		FormulaTokenType;
  value: 		string;
}

export interface FormulaNumberToken extends FormulaTokenBase {
  type: FormulaTokenType.Number;
}

export interface FormulaOperatorToken extends FormulaTokenBase {
  type: FormulaTokenType.Operator;
}

export interface FormulaIdentifierToken extends FormulaTokenBase {
  type: FormulaTokenType.Identifier;
}

export interface FormulaParenOpenToken extends FormulaTokenBase {
  type: FormulaTokenType.ParenOpen;
}

export interface FormulaParenCloseToken extends FormulaTokenBase {
  type: FormulaTokenType.ParenClose;
}

export interface FormulaCommaToken extends FormulaTokenBase {
  type: FormulaTokenType.Comma;
}

export interface FormulaWhitespaceToken extends FormulaTokenBase {
  type: FormulaTokenType.Whitespace;
}

export type FormulaToken =
  | FormulaNumberToken
  | FormulaOperatorToken
  | FormulaIdentifierToken
  | FormulaParenOpenToken
  | FormulaParenCloseToken
  | FormulaCommaToken
  | FormulaWhitespaceToken
  ;

