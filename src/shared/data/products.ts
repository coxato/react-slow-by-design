import { cached, createFaker, pad, REFERENCE_DATE } from './random';

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: string;
  description: string;
  /** Price in US dollars, two decimals. */
  price: number;
  stock: number;
  rating: number;
  reviewCount: number;
  /** Units sold per week over the last 12 weeks (oldest first). */
  salesHistory: number[];
  createdAt: string;
}

export type ProductCatalogSize = 2000 | 10000;

const CATEGORIES = ['Audio', 'Computers', 'Phones', 'Home', 'Kitchen', 'Outdoors', 'Gaming', 'Office', 'Wearables', 'Cameras'];

const NOUNS_BY_CATEGORY: Record<string, string[]> = {
  Audio: ['Headphones', 'Earbuds', 'Speaker', 'Soundbar', 'Microphone', 'Turntable'],
  Computers: ['Laptop', 'Keyboard', 'Mouse', 'Monitor', 'Docking Station', 'Webcam'],
  Phones: ['Phone Case', 'Charger', 'Power Bank', 'Phone Stand', 'Screen Protector'],
  Home: ['Desk Lamp', 'Air Purifier', 'Smart Plug', 'Thermostat', 'Doorbell'],
  Kitchen: ['Kettle', 'Coffee Grinder', 'Blender', 'Toaster', 'Scale'],
  Outdoors: ['Backpack', 'Water Bottle', 'Headlamp', 'Tent', 'Camping Chair'],
  Gaming: ['Controller', 'Gaming Headset', 'Gaming Mouse', 'Racing Wheel', 'Capture Card'],
  Office: ['Desk Organizer', 'Notebook', 'Standing Desk', 'Office Chair', 'Label Printer'],
  Wearables: ['Smartwatch', 'Fitness Band', 'Sleep Tracker', 'Smart Ring'],
  Cameras: ['Action Camera', 'Tripod', 'Camera Bag', 'Lens Kit', 'Ring Light'],
};

const ADJECTIVES = ['Wireless', 'Compact', 'Pro', 'Ultra', 'Portable', 'Smart', 'Classic', 'Mini', 'Max', 'Studio', 'Travel', 'Eco', 'Rugged', 'Slim', 'Noise-Cancelling'];

function generateProducts(count: number): Product[] {
  const faker = createFaker(count === 10000 ? 1010 : 1001);
  const brands = Array.from({ length: 40 }, () => faker.company.name().split(/[ ,-]/)[0]);
  return Array.from({ length: count }, (_, index) => {
    const category = faker.helpers.arrayElement(CATEGORIES);
    const noun = faker.helpers.arrayElement(NOUNS_BY_CATEGORY[category]);
    const adjective = faker.helpers.arrayElement(ADJECTIVES);
    const brand = faker.helpers.arrayElement(brands);
    const base = faker.number.int({ min: 5, max: 120 });
    return {
      id: `p-${pad(index + 1, 5)}`,
      sku: `${category.slice(0, 3).toUpperCase()}-${pad(faker.number.int({ min: 0, max: 99999 }), 5)}`,
      name: `${brand} ${adjective} ${noun}`,
      brand,
      category,
      description: faker.commerce.productDescription(),
      price: Number(faker.commerce.price({ min: 9, max: 1499, dec: 2 })),
      stock: faker.helpers.weightedArrayElement([
        { weight: 1, value: 0 },
        { weight: 2, value: faker.number.int({ min: 1, max: 9 }) },
        { weight: 7, value: faker.number.int({ min: 10, max: 900 }) },
      ]),
      rating: faker.number.float({ min: 2.5, max: 5, fractionDigits: 1 }),
      reviewCount: faker.number.int({ min: 0, max: 4000 }),
      salesHistory: Array.from({ length: 12 }, () => Math.max(0, base + faker.number.int({ min: -base, max: base }))),
      createdAt: faker.date.past({ years: 3, refDate: REFERENCE_DATE }).toISOString(),
    };
  });
}

/** 2,000 or 10,000 products. Deterministic and cached. Treat the result as read-only. */
export function getProducts(size: ProductCatalogSize = 2000): readonly Product[] {
  return cached(`products:${size}`, () => generateProducts(size));
}
