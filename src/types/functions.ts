import { type Decimal } from "decimal.js";
import { type FormulaNode } from "./nodes.ts";

export type FormulaParameters = Record<string, string | number | Decimal>;
export type Formula<Parameters extends FormulaParameters = FormulaParameters> = (variables: Parameters) => Decimal;

export type FormulaAssembler = (node: FormulaNode) => string;
export type FormulaCompiler<Parameters extends FormulaParameters = FormulaParameters> =  (node: FormulaNode) => Formula<Parameters>;
