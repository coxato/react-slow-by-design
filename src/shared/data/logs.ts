import type { Faker } from '@faker-js/faker';
import { cached, createFaker, REFERENCE_DATE } from './random';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogLine {
  id: number;
  timestamp: string;
  level: LogLevel;
  service: string;
  message: string;
}

type Template = { level: LogLevel; weight: number; message: (f: Faker) => string };

const ms = (f: Faker, min: number, max: number) => `(${f.number.int({ min, max })} ms)`;
const id = (f: Faker) => f.number.int({ min: 1000, max: 99999 });

/** Realistic messages per service. Requests carry a URL and a duration, like "(123 ms)". */
const TEMPLATES: Record<string, Template[]> = {
  'api-gateway': [
    { level: 'info', weight: 10, message: (f) => `GET https://api.example.com/v1/orders/${id(f)} 200 ${ms(f, 8, 240)}` },
    { level: 'info', weight: 6, message: (f) => `POST https://api.example.com/v1/cart/items 201 ${ms(f, 12, 300)}` },
    { level: 'warn', weight: 2, message: (f) => `GET https://api.example.com/v1/products?page=${f.number.int({ min: 1, max: 40 })} 429 rate limited ${ms(f, 1, 5)}` },
    { level: 'error', weight: 1, message: (f) => `POST https://api.example.com/v1/checkout 502 upstream timeout ${ms(f, 3000, 3100)}` },
  ],
  auth: [
    { level: 'info', weight: 8, message: (f) => `user u-${id(f)} signed in` },
    { level: 'debug', weight: 5, message: (f) => `session s-${id(f)} refreshed` },
    { level: 'warn', weight: 2, message: (f) => `failed sign-in for user u-${id(f)} (wrong password)` },
    { level: 'error', weight: 1, message: (f) => `token refresh failed for user u-${id(f)}: timeout calling https://idp.example.com/token ${ms(f, 5000, 5050)}` },
  ],
  billing: [
    { level: 'info', weight: 6, message: (f) => `charge ch_${id(f)} succeeded ${ms(f, 120, 900)}` },
    { level: 'warn', weight: 2, message: (f) => `retrying charge ch_${id(f)} (attempt ${f.number.int({ min: 2, max: 4 })})` },
    { level: 'error', weight: 1, message: (f) => `timeout calling payment provider https://pay.example.com/charge ${ms(f, 10000, 10080)}` },
    { level: 'debug', weight: 3, message: (f) => `invoice inv-${id(f)} rendered ${ms(f, 30, 200)}` },
  ],
  search: [
    { level: 'debug', weight: 6, message: (f) => `query "${f.commerce.productAdjective().toLowerCase()} ${f.commerce.product().toLowerCase()}" returned ${f.number.int({ min: 0, max: 400 })} results ${ms(f, 4, 180)}` },
    { level: 'warn', weight: 2, message: (f) => `slow query on products index ${ms(f, 800, 2500)}` },
    { level: 'info', weight: 2, message: (f) => `reindexed ${f.number.int({ min: 50, max: 900 })} products ${ms(f, 400, 4000)}` },
  ],
  worker: [
    { level: 'info', weight: 6, message: (f) => `job export-${id(f)} finished ${ms(f, 200, 9000)}` },
    { level: 'warn', weight: 2, message: (f) => `job email-${id(f)} retry scheduled (attempt ${f.number.int({ min: 2, max: 5 })})` },
    { level: 'error', weight: 1, message: (f) => `job report-${id(f)} failed: timeout after 30000 ms` },
  ],
  notifications: [
    { level: 'info', weight: 6, message: (f) => `sent ${f.helpers.arrayElement(['order shipped', 'password reset', 'welcome', 'invoice'])} email to u-${id(f)}` },
    { level: 'warn', weight: 1, message: (f) => `webhook https://hooks.example.com/w/${id(f)} timed out ${ms(f, 8000, 8050)}` },
    { level: 'debug', weight: 3, message: (f) => `push notification queued for device d-${id(f)}` },
  ],
  inventory: [
    { level: 'info', weight: 5, message: (f) => `sync with warehouse https://wh.example.com/sync ${ms(f, 300, 2200)}` },
    { level: 'warn', weight: 2, message: (f) => `stock for sku-${id(f)} below threshold (${f.number.int({ min: 0, max: 9 })} left)` },
    { level: 'debug', weight: 3, message: (f) => `reserved ${f.number.int({ min: 1, max: 5 })} units of sku-${id(f)}` },
  ],
};

const SERVICES = Object.keys(TEMPLATES);

/** 20,000 log lines, oldest first. Read-only. */
export function getLogLines(): readonly LogLine[] {
  return cached('logs', () => {
    const faker = createFaker(6001);
    const start = REFERENCE_DATE.getTime() - 20000 * 1500;
    return Array.from({ length: 20000 }, (_, index) => {
      const service = faker.helpers.arrayElement(SERVICES);
      const template = faker.helpers.weightedArrayElement(TEMPLATES[service].map((t) => ({ weight: t.weight, value: t })));
      return {
        id: index + 1,
        timestamp: new Date(start + index * 1500).toISOString(),
        level: template.level,
        service,
        message: template.message(faker),
      };
    });
  });
}
