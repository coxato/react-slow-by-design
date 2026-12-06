import { cached, createFaker } from './random';

export interface DashboardData {
  visitors: { total: number; trend: number[] };
  revenue: { total: number; currency: 'USD'; trend: number[] };
  orders: { total: number; pending: number };
  conversion: { rate: number };
  topProducts: { id: string; name: string; sold: number }[];
  regions: { name: string; share: number }[];
  support: { open: number; avgResponseMinutes: number };
  uptime: { percent: number; incidents: number };
}

/** The initial dashboard payload. Read-only. */
export function getDashboardSeed(): DashboardData {
  return cached('dashboard', () => {
    const faker = createFaker(10001);
    const trend = (min: number, max: number) => Array.from({ length: 14 }, () => faker.number.int({ min, max }));
    return {
      visitors: { total: 18234, trend: trend(900, 1600) },
      revenue: { total: 248130.55, currency: 'USD', trend: trend(12000, 22000) },
      orders: { total: 3120, pending: 87 },
      conversion: { rate: 3.4 },
      topProducts: Array.from({ length: 5 }, (_, index) => ({
        id: `p-${index + 1}`,
        name: faker.commerce.productName(),
        sold: faker.number.int({ min: 100, max: 900 }),
      })),
      regions: [
        { name: 'North America', share: 41 },
        { name: 'Europe', share: 33 },
        { name: 'Asia Pacific', share: 18 },
        { name: 'Other', share: 8 },
      ],
      support: { open: 23, avgResponseMinutes: 42 },
      uptime: { percent: 99.95, incidents: 1 },
    };
  });
}
