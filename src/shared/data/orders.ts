import { cached, createFaker, REFERENCE_DATE } from './random';

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'refunded';

export interface Order {
  id: string;
  number: number;
  customer: string;
  email: string;
  country: string;
  status: OrderStatus;
  items: number;
  /** Total in US dollars, two decimals. */
  total: number;
  createdAt: string;
}

const STATUSES: OrderStatus[] = ['pending', 'paid', 'shipped', 'delivered', 'refunded'];

/** 10,000 orders. Deterministic and cached. Treat the result as read-only. */
export function getOrders(): readonly Order[] {
  return cached('orders', () => {
    const faker = createFaker(2001);
    return Array.from({ length: 10000 }, (_, index) => {
      const first = faker.person.firstName();
      const last = faker.person.lastName();
      return {
        id: `o-${index + 1}`,
        number: 100001 + index,
        customer: `${first} ${last}`,
        email: faker.internet.email({ firstName: first, lastName: last }).toLowerCase(),
        country: faker.location.country(),
        status: faker.helpers.arrayElement(STATUSES),
        items: faker.number.int({ min: 1, max: 12 }),
        total: Number(faker.commerce.price({ min: 8, max: 2400, dec: 2 })),
        createdAt: faker.date.past({ years: 1, refDate: REFERENCE_DATE }).toISOString(),
      };
    });
  });
}
