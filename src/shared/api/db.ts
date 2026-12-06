import {
  getDashboardSeed,
  getInstruments,
  getNotes,
  getOrders,
  getPosts,
  getProducts,
  getUsers,
  type DashboardData,
  type Instrument,
  type Note,
  type Order,
  type Post,
  type Product,
  type User,
} from '../data';

export interface AnalyticsEvent {
  type: string;
  payload: Record<string, unknown>;
  receivedAt: number;
}

interface Tables {
  products: Product[];
  productsLarge: Product[];
  orders: Order[];
  users: User[];
  posts: Post[];
  notes: Note[];
  instruments: Instrument[];
  analytics: AnalyticsEvent[];
  dashboard: DashboardData;
  dashboardFetches: number;
}

let tables: Partial<Tables> = {};

function table<K extends keyof Tables>(key: K, create: () => Tables[K]): Tables[K] {
  if (tables[key] === undefined) tables[key] = create();
  return tables[key] as Tables[K];
}

const copyAll = <T extends object>(rows: readonly T[]): T[] => rows.map((row) => ({ ...row }));

/**
 * The in-memory database behind the fake API.
 *
 * Tables are copied lazily from the seeded data, so a reset is instant and
 * the next read starts from the same data again. Reset whenever an exercise
 * mounts (including when the HUD switch changes version) and before each test.
 */
export const db = {
  get products() {
    return table('products', () => copyAll(getProducts(2000)));
  },
  get productsLarge() {
    return table('productsLarge', () => copyAll(getProducts(10000)));
  },
  get orders() {
    return table('orders', () => copyAll(getOrders()));
  },
  get users() {
    return table('users', () => copyAll(getUsers()));
  },
  get posts() {
    return table('posts', () => copyAll(getPosts()));
  },
  get notes() {
    return table('notes', () => copyAll(getNotes()));
  },
  get instruments() {
    return table('instruments', () => copyAll(getInstruments()));
  },
  get analytics() {
    return table('analytics', () => []);
  },
  get dashboard() {
    return table('dashboard', () => structuredClone(getDashboardSeed()));
  },
  set dashboard(next: DashboardData) {
    tables.dashboard = next;
  },
  get dashboardFetches() {
    return tables.dashboardFetches ?? 0;
  },
  set dashboardFetches(next: number) {
    tables.dashboardFetches = next;
  },
  reset() {
    tables = {};
  },
};
