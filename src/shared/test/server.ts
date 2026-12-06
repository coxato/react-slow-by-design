import { setupServer } from 'msw/node';
import { getAllHandlers } from '../api/allHandlers';

/** The fake API in tests. Use `server.use(...)` in a test to add one-off handlers. */
export const server = setupServer(...getAllHandlers());
