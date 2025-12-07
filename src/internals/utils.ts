import { type FormulaPosition, type FormulaRange } from "../types/ranges.ts";

export function enumValues<T>(e: Record<string, T>): T[] {
  return Object.entries(e)
    .filter(([key]) => !key.match(/^\d+$/))
    .map(([, value]) => value);
}

export function escapeRegex(str: string) {
  return str.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
}

export function choiceRegex(choices: string[], flags?: string): RegExp {
  choices = [...new Set(choices)].sort((a, b) => b.length - a.length);
  return new RegExp(`^(?:${choices.map(escapeRegex).join("|")})`, flags);
}

export function combinedRange(...ranges: FormulaRange[]): FormulaRange {
  if (ranges.length === 0) throw new Error("Cannot combine empty ranges");
  let leftMost = ranges[0]!.start, rightMost = ranges[0]!.end;
  for (const { start, end } of ranges) {
    if (start.offset < leftMost.offset) leftMost = start;
    if (end.offset > rightMost.offset) rightMost = end;
  }
  return { start: leftMost, end: rightMost };
}

export function positionRange(position: FormulaPosition): FormulaRange {
  return { start: position, end: position };
}

export function formatPosition(position: FormulaPosition): string {
  return `${position.line}:${position.column}`;
}

export function formatRange(range: FormulaRange): string {
  if (range.start.offset === range.end.offset) return formatPosition(range.start);
  return `${formatPosition(range.start)}-${formatPosition(range.end)}`;
}

export class FormulaParseError extends Error {
  constructor(
    message: string,
    public code: string,
    public range: FormulaRange
  ) {
    super(`FormulaParseError at ${formatRange(range)}: ${code}\n\t${message}`);
  }
}
