import { cached, createFaker, REFERENCE_DATE } from './random';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogLine {
  id: number;
  timestamp: string;
  level: LogLevel;
  service: string;
  message: string;
}

const SERVICES = ['api-gateway', 'auth', 'billing', 'search', 'worker', 'notifications', 'inventory'];

/** 20,000 log lines, oldest first. Read-only. */
export function getLogLines(): readonly LogLine[] {
  return cached('logs', () => {
    const faker = createFaker(6001);
    const start = REFERENCE_DATE.getTime() - 20000 * 1500;
    return Array.from({ length: 20000 }, (_, index) => ({
      id: index + 1,
      timestamp: new Date(start + index * 1500).toISOString(),
      level: faker.helpers.weightedArrayElement([
        { weight: 3, value: 'debug' as const },
        { weight: 10, value: 'info' as const },
        { weight: 2, value: 'warn' as const },
        { weight: 1, value: 'error' as const },
      ]),
      service: faker.helpers.arrayElement(SERVICES),
      message: `${faker.hacker.verb()} ${faker.hacker.noun()} ${faker.internet.url()} (${faker.number.int({ min: 1, max: 999 })} ms)`,
    }));
  });
}
