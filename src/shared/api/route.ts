import { http, HttpResponse, type HttpHandler } from 'msw/http';
import { apiBase } from './client';
import { apiConfig, type Latency } from './config';
import { requestLog } from './requestLog';

export type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';

export interface RouteContext {
  request: Request;
  params: Record<string, string>;
  url: URL;
}

export type RouteResolver = (context: RouteContext) => Response | Promise<Response>;

export interface RouteOptions {
  /** Overrides the global latency for this route only. */
  latencyMs?: Latency;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Path relative to the app base, e.g. `/api/search`, used in the request log. */
function logPath(url: URL): string {
  const base = new URL(import.meta.env.BASE_URL, window.location.origin).pathname;
  return `/${url.pathname.slice(base.length)}`;
}

/**
 * Defines a fake API route under `/api`.
 *
 * Every route waits for the configured latency first and only then runs the
 * resolver, so the server applies requests in the order they *arrive*.
 * Slow requests that were sent first can arrive last, like on a real network.
 * Each request is recorded in the request log, and can fail on purpose
 * (error rate or `apiConfig.failNext(n)`).
 */
export function apiRoute(method: HttpMethod, path: string, resolver: RouteResolver, options: RouteOptions = {}): HttpHandler {
  return http[method](`${apiBase()}${path}`, async ({ request, params }) => {
    const url = new URL(request.url);
    const entry = requestLog.start(request.method, logPath(url), url.search.slice(1));
    await wait(apiConfig.nextLatency(options.latencyMs));

    let response: Response;
    if (apiConfig.shouldFail()) {
      response = HttpResponse.json({ message: 'Something went wrong on the server (simulated).' }, { status: 500 });
    } else {
      response = await resolver({ request, params: params as Record<string, string>, url });
    }
    requestLog.finish(entry, response.status, request.signal.aborted);
    return response;
  });
}

export const json = HttpResponse.json.bind(HttpResponse);

export function notFound(message = 'Not found'): Response {
  return HttpResponse.json({ message }, { status: 404 });
}

export function noContent(): Response {
  return new HttpResponse(null, { status: 204 });
}
