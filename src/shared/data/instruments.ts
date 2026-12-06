import { cached, createFaker } from './random';

export interface Instrument {
  id: string;
  symbol: string;
  name: string;
  sector: string;
  price: number;
  previousClose: number;
}

const SECTORS = ['Technology', 'Energy', 'Healthcare', 'Financials', 'Industrials', 'Utilities', 'Materials', 'Consumer'];

/** 2,000 instruments with unique symbols. Read-only. */
export function getInstruments(): readonly Instrument[] {
  return cached('instruments', () => {
    const faker = createFaker(9001);
    const used = new Set<string>();
    return Array.from({ length: 2000 }, (_, index) => {
      let symbol = faker.string.alpha({ length: { min: 3, max: 4 }, casing: 'upper' });
      while (used.has(symbol)) symbol = faker.string.alpha({ length: 4, casing: 'upper' });
      used.add(symbol);
      const price = faker.number.float({ min: 5, max: 900, fractionDigits: 2 });
      return {
        id: `i-${index + 1}`,
        symbol,
        name: faker.company.name(),
        sector: faker.helpers.arrayElement(SECTORS),
        price,
        previousClose: price,
      };
    });
  });
}
