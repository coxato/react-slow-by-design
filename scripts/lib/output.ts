/**
 * Tiny ANSI helpers. Colors are skipped when the output is not a terminal or NO_COLOR is set.
 * FORCE_COLOR=1 keeps them in a pipe (the "Run checks" button turns them into colors on the page).
 */
const useColor = (process.stdout.isTTY || process.env.FORCE_COLOR === '1') && !process.env.NO_COLOR;

const wrap = (code: number, reset: number) => (text: string) => (useColor ? `\u001b[${code}m${text}\u001b[${reset}m` : text);

export const bold = wrap(1, 22);
export const dim = wrap(2, 22);
export const red = wrap(31, 39);
export const green = wrap(32, 39);
export const yellow = wrap(33, 39);
export const cyan = wrap(36, 39);

const ANSI = new RegExp(`${String.fromCharCode(27)}\\[\\d+m`, 'g');

export function stripAnsi(text: string): string {
  return text.replace(ANSI, '');
}

export function pad(text: string, width: number): string {
  return text + ' '.repeat(Math.max(0, width - stripAnsi(text).length));
}
