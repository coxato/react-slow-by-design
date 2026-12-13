import { describe, expect, it } from 'vitest';
import { parseAnsi } from './ansi';

const ESC = String.fromCharCode(27);

describe('parseAnsi', () => {
  it('turns the colors check.ts prints into styled segments', () => {
    const text = `${ESC}[32m✓${ESC}[39m ok\n${ESC}[1m${ESC}[33mgoal${ESC}[39m${ESC}[22m`;
    expect(parseAnsi(text)).toEqual([
      { text: '✓', bold: false, dim: false, color: 'green' },
      { text: ' ok\n', bold: false, dim: false, color: null },
      { text: 'goal', bold: true, dim: false, color: 'yellow' },
    ]);
  });

  it('drops sequences it does not know and keeps plain text as is', () => {
    expect(parseAnsi(`a${ESC}[2Kb${ESC}[0mc`).map((segment) => segment.text)).toEqual(['a', 'b', 'c']);
    expect(parseAnsi('<img src=x onerror=alert(1)>')).toEqual([
      { text: '<img src=x onerror=alert(1)>', bold: false, dim: false, color: null },
    ]);
  });
});
