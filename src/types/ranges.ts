
export interface FormulaPosition {
  line:   number;
  column: number;
  offset: number;
}

export interface FormulaRange {
  start: FormulaPosition;
  end:   FormulaPosition;
}
