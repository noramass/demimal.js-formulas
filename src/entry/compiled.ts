import { type Formula, type FormulaParameters } from "src/types";
import { tokenizeFormula } from "src/internals/tokenizer";
import { parseFormula } from "src/internals/parser";
import { compileFormula } from "src/internals/compiler";

export type * from "src/types";

export function createFormula<Params extends FormulaParameters = FormulaParameters>(formula: string): Formula<Params> {
  const tokens = tokenizeFormula(formula);
  const ast = parseFormula(tokens);
  return compileFormula(ast);
}

export default createFormula;
