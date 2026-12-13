/** Terminal colors (the few `scripts/lib/output.ts` prints) → text segments with styles. Anything else is dropped. */
export type AnsiColor = 'red' | 'green' | 'yellow' | 'cyan';

export interface AnsiSegment {
  text: string;
  bold: boolean;
  dim: boolean;
  color: AnsiColor | null;
}

const COLORS: Record<number, AnsiColor> = { 31: 'red', 32: 'green', 33: 'yellow', 36: 'cyan' };
const ESCAPE = String.fromCharCode(27);
const SEQUENCE = new RegExp(`${ESCAPE}\\[([\\d;]*)([A-Za-z])`, 'g');

export function parseAnsi(input: string): AnsiSegment[] {
  const segments: AnsiSegment[] = [];
  let style = { bold: false, dim: false, color: null as AnsiColor | null };
  let last = 0;
  const push = (text: string) => {
    if (text) segments.push({ text, ...style });
  };
  for (const match of input.matchAll(SEQUENCE)) {
    push(input.slice(last, match.index));
    last = match.index + match[0].length;
    if (match[2] !== 'm') continue; // Cursor moves and the like: ignore.
    for (const code of (match[1] || '0').split(';').map(Number)) {
      if (code === 0) style = { bold: false, dim: false, color: null };
      else if (code === 1) style = { ...style, bold: true };
      else if (code === 2) style = { ...style, dim: true };
      else if (code === 22) style = { ...style, bold: false, dim: false };
      else if (code === 39) style = { ...style, color: null };
      else if (code in COLORS) style = { ...style, color: COLORS[code] };
    }
  }
  push(input.slice(last));
  return segments;
}
