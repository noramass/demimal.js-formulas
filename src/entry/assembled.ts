import { type Formula, type FormulaParameters } from "src/types";
import { tokenizeFormula } from "src/internals/tokenizer";
import { parseFormula } from "src/internals/parser";
import { assembleFormula } from "src/internals/assembler";

export type * from "src/types";

export function createFormula<Params extends FormulaParameters = FormulaParameters>(formula: string): Formula<Params> {
  const tokens = tokenizeFormula(formula);
  const ast = parseFormula(tokens);
  return assembleFormula(ast);
}

export default createFormula;
