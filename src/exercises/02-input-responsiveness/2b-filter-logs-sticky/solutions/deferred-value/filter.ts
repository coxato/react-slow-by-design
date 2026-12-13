import type { LogLine } from '@shared/data';
import { simulateWork } from '@shared/perf';

export const MAX_SHOWN = 500;

export interface FilterResult {
  /** How many lines match. */
  total: number;
  /** The newest matching lines, at most MAX_SHOWN. */
  shown: LogLine[];
}

/** Lowercase "service message" per line, computed once. */
const searchTexts = new WeakMap<readonly LogLine[], string[]>();

function searchTextsOf(lines: readonly LogLine[]): string[] {
  let texts = searchTexts.get(lines);
  if (!texts) {
    texts = lines.map((line) => `${line.service} ${line.message}`.toLowerCase());
    searchTexts.set(lines, texts);
  }
  return texts;
}

/** Case-insensitive match on the service and the message. Lines are oldest first; results are newest first. */
export function filterLines(lines: readonly LogLine[], query: string): FilterResult {
  const needle = query.trim().toLowerCase();
  const texts = searchTextsOf(lines);
  const shown: LogLine[] = [];
  let total = 0;
  for (let index = lines.length - 1; index >= 0; index--) {
    const line = lines[index];
    if (needle && !texts[index].includes(needle)) continue;
    total += 1;
    if (shown.length < MAX_SHOWN) shown.push(line);
  }
  return { total, shown };
}

/** Splits `text` into parts, marking the ones that match `query` (case-insensitive). */
export function highlight(text: string, query: string): { text: string; match: boolean }[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [{ text, match: false }];
  const parts: { text: string; match: boolean }[] = [];
  const lower = text.toLowerCase();
  let start = 0;
  for (let found = lower.indexOf(needle); found !== -1; found = lower.indexOf(needle, start)) {
    if (found > start) parts.push({ text: text.slice(start, found), match: false });
    parts.push({ text: text.slice(found, found + needle.length), match: true });
    start = found + needle.length;
  }
  if (start < text.length) parts.push({ text: text.slice(start), match: false });
  return parts;
}

export interface ParsedMessage {
  text: string;
  url: string | null;
  durationMs: number | null;
}

/** Splits a log message into its text, the URL it mentions and the request duration. */
export function parseMessage(message: string): ParsedMessage {
  // Real log viewers run a structured-log parser here (fields, JSON, ANSI colors).
  simulateWork(0.4);
  const url = message.match(/https?:\/\/\S+/)?.[0] ?? null;
  const duration = message.match(/\((\d+) ms\)$/);
  let text = message;
  if (url) text = text.replace(url, '');
  if (duration) text = text.replace(duration[0], '');
  return { text: text.trim(), url, durationMs: duration ? Number(duration[1]) : null };
}
