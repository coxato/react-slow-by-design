import type { HttpHandler } from 'msw/http';
import { CURRENT_USER_ID, getFeedPage, type Note, type Product, type User } from '../data';
import { db } from './db';
import { apiRoute, json, noContent, notFound } from './route';

function int(value: string | null, fallback: number): number {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isNaN(parsed) ? fallback : parsed;
}

function productTable(url: URL): Product[] {
  return url.searchParams.get('catalog') === 'large' ? db.productsLarge : db.products;
}

/**
 * Endpoints shared by all exercises. An exercise can add its own in its
 * `handlers.ts` (export `handlers`); they are picked up automatically.
 */
export const sharedHandlers: HttpHandler[] = [
  // Products ---------------------------------------------------------------
  apiRoute('get', '/products', ({ url }) => {
    const rows = productTable(url);
    const offset = int(url.searchParams.get('offset'), 0);
    const limit = int(url.searchParams.get('limit'), rows.length);
    return json({ items: rows.slice(offset, offset + limit), total: rows.length });
  }),
  apiRoute('get', '/products/:id', ({ params, url }) => {
    const product = productTable(url).find((row) => row.id === params.id);
    return product ? json(product) : notFound('Product not found');
  }),
  apiRoute('post', '/products', async ({ request }) => {
    const input = (await request.json()) as Partial<Product>;
    const rows = db.products;
    const product: Product = {
      id: `p-${String(rows.length + 1).padStart(5, '0')}`,
      sku: `NEW-${String(rows.length + 1).padStart(5, '0')}`,
      name: String(input.name ?? 'Untitled product'),
      brand: String(input.brand ?? 'House brand'),
      category: String(input.category ?? 'Office'),
      description: String(input.description ?? ''),
      price: Number(input.price ?? 0),
      stock: Number(input.stock ?? 0),
      rating: 0,
      reviewCount: 0,
      salesHistory: Array.from({ length: 12 }, () => 0),
      createdAt: new Date().toISOString(),
    };
    rows.unshift(product);
    return json(product, { status: 201 });
  }),

  // Search -----------------------------------------------------------------
  apiRoute('get', '/search', ({ url }) => {
    const query = (url.searchParams.get('q') ?? '').trim().toLowerCase();
    const limit = int(url.searchParams.get('limit'), 20);
    const words = query.split(/\s+/).filter(Boolean);
    const items =
      words.length === 0
        ? []
        : db.products.filter((product) => {
            const haystack = `${product.name} ${product.category}`.toLowerCase();
            return words.every((word) => haystack.includes(word));
          });
    return json({ query, total: items.length, items: items.slice(0, limit) });
  }),

  // Orders -----------------------------------------------------------------
  apiRoute('get', '/orders', () => json({ items: db.orders, total: db.orders.length })),

  // Users ------------------------------------------------------------------
  apiRoute('get', '/me', () => json(db.users.find((user) => user.id === CURRENT_USER_ID))),
  apiRoute('get', '/users', ({ url }) => {
    const team = url.searchParams.get('team');
    const query = (url.searchParams.get('q') ?? '').toLowerCase();
    const items = db.users.filter(
      (user) => (!team || user.team === team) && (!query || user.name.toLowerCase().includes(query)),
    );
    return json({ items, total: items.length });
  }),
  apiRoute('get', '/users/:id', ({ params }) => {
    const user = db.users.find((row) => row.id === params.id);
    return user ? json(user) : notFound('User not found');
  }),
  apiRoute('patch', '/users/:id', async ({ params, request }) => {
    const user = db.users.find((row) => row.id === params.id);
    if (!user) return notFound('User not found');
    Object.assign(user, (await request.json()) as Partial<User>, { id: user.id });
    return json(user);
  }),

  // Posts and likes --------------------------------------------------------
  apiRoute('get', '/posts', ({ url }) => {
    const offset = int(url.searchParams.get('offset'), 0);
    const limit = int(url.searchParams.get('limit'), 20);
    return json({ items: db.posts.slice(offset, offset + limit), total: db.posts.length });
  }),
  apiRoute('post', '/posts/:id/like', ({ params }) => {
    const post = db.posts.find((row) => row.id === params.id);
    if (!post) return notFound('Post not found');
    if (!post.likedByMe) {
      post.likedByMe = true;
      post.likeCount += 1;
    }
    return json(post);
  }),
  apiRoute('delete', '/posts/:id/like', ({ params }) => {
    const post = db.posts.find((row) => row.id === params.id);
    if (!post) return notFound('Post not found');
    if (post.likedByMe) {
      post.likedByMe = false;
      post.likeCount -= 1;
    }
    return json(post);
  }),

  // Feed (infinite, deterministic per cursor) --------------------------------
  apiRoute('get', '/feed', ({ url }) => json(getFeedPage(int(url.searchParams.get('cursor'), 0)))),

  // Notes ------------------------------------------------------------------
  apiRoute('get', '/notes', () => json({ items: db.notes, total: db.notes.length })),
  apiRoute('get', '/notes/:id', ({ params }) => {
    const note = db.notes.find((row) => row.id === params.id);
    return note ? json(note) : notFound('Note not found');
  }),
  apiRoute('put', '/notes/:id', async ({ params, request }) => {
    const note = db.notes.find((row) => row.id === params.id);
    if (!note) return notFound('Note not found');
    const input = (await request.json()) as Partial<Note>;
    note.title = input.title ?? note.title;
    note.content = input.content ?? note.content;
    note.updatedAt = new Date().toISOString();
    return json(note);
  }),

  // Dashboard: every fetch after the first changes only `visitors` ------------
  apiRoute('get', '/dashboard', () => {
    if (db.dashboardFetches > 0) {
      const current = db.dashboard;
      db.dashboard = { ...current, visitors: { ...current.visitors, total: current.visitors.total + 7 } };
    }
    db.dashboardFetches += 1;
    return json(db.dashboard);
  }),

  // Analytics --------------------------------------------------------------
  apiRoute('post', '/analytics', async ({ request }) => {
    const body = (await request.json()) as { type?: string } & Record<string, unknown>;
    db.analytics.push({ type: String(body.type ?? 'event'), payload: body, receivedAt: performance.now() });
    return noContent();
  }),
  apiRoute('get', '/analytics', () => json({ items: db.analytics })),

  // Instruments ------------------------------------------------------------
  apiRoute('get', '/instruments', () => json({ items: db.instruments })),
];
