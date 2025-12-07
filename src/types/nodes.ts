import { type Decimal } from "decimal.js";
import type { BinaryOperator, UnaryOperator } from './operators';
import type { FormulaRange } from './ranges.ts';

export enum FormulaNodeType {
  Number 						= "number",
  Identifier 			  = "identifier",
  BinaryOperation  	= "binary",
  UnaryOperation 		= "unary",
  FunctionCall 			= "functionCall",
  Expression        = "expression",
}

export interface FormulaNodeBase extends FormulaRange {
  type: FormulaNodeType;
}

export interface FormulaNumberNode extends FormulaNodeBase {
  type:  FormulaNodeType.Number;
  value: Decimal;
}

export interface FormulaIdentifierNode extends FormulaNodeBase {
  type:  FormulaNodeType.Identifier;
  value: string;
}

export interface FormulaBinaryOperationNode extends FormulaNodeBase {
  type:     FormulaNodeType.BinaryOperation;
  operator: BinaryOperator;
  left:     FormulaNode;
  right:    FormulaNode;
}

export interface FormulaUnaryOperationNode extends FormulaNodeBase {
  type:     FormulaNodeType.UnaryOperation;
  operator: UnaryOperator;
  operand:  FormulaNode;
}

export interface FormulaFunctionCallNode extends FormulaNodeBase {
  type:       FormulaNodeType.FunctionCall;
  identifier: FormulaIdentifierNode;
  parameters:  FormulaNode[];
}

export interface FormulaExpressionNode extends FormulaNodeBase {
  type: FormulaNodeType.Expression;
  body: FormulaNode;
  parentheses: boolean;
}

export type FormulaNode =
  | FormulaNumberNode
  | FormulaIdentifierNode
  | FormulaBinaryOperationNode
  | FormulaUnaryOperationNode
  | FormulaFunctionCallNode
  | FormulaExpressionNode
  ;
