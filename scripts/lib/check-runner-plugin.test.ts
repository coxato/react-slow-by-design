import { EventEmitter } from 'node:events';
import path from 'node:path';
import type { ViteDevServer, WebSocketClient } from 'vite';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const spawned = vi.hoisted(() => [] as { command: string; args: string[]; options: Record<string, unknown>; child: FakeChild }[]);

class FakeChild extends EventEmitter {
  stdout = Object.assign(new EventEmitter(), { setEncoding: () => this.stdout });
  stderr = Object.assign(new EventEmitter(), { setEncoding: () => this.stderr });
  kill = vi.fn(() => {
    this.emit('close', null);
    return true;
  });
}

vi.mock('node:child_process', () => ({
  spawn: (command: string, args: string[], options: Record<string, unknown>) => {
    const child = new FakeChild();
    spawned.push({ command, args, options, child });
    return child;
  },
}));

const { checkRunner } = await import('./check-runner-plugin.ts');
const { ROOT } = await import('./exercises.ts');

type Handler = (data: unknown, client: WebSocketClient) => void;

function setup() {
  const handlers = new Map<string, Handler>();
  const server = { ws: { on: (event: string, handler: Handler) => handlers.set(event, handler) } } as unknown as ViteDevServer;
  const plugin = checkRunner();
  (plugin.configureServer as (server: ViteDevServer) => void)(server);
  const client = () => {
    const sent: unknown[] = [];
    return { sent, client: { send: (_event: string, payload: unknown) => sent.push(payload) } as unknown as WebSocketClient };
  };
  const fire = (event: string, data: unknown, target: WebSocketClient) => handlers.get(event)?.(data, target);
  return { plugin, client, fire };
}

beforeEach(() => {
  spawned.length = 0;
});

describe('check runner plugin (dev server)', () => {
  it('only exists in the dev server', () => {
    expect(setup().plugin.apply).toBe('serve');
  });

  it('runs the fixed check script for a known id, without a shell', () => {
    const { client, fire } = setup();
    const a = client();
    fire('rsbd:checks:run', { id: '1a' }, a.client);

    expect(spawned).toHaveLength(1);
    const [run] = spawned;
    expect(run.command).toBe(process.execPath);
    expect(run.args).toEqual(['--disable-warning=ExperimentalWarning', path.join(ROOT, 'scripts/check.ts'), '1a']);
    expect(run.options).toMatchObject({ cwd: ROOT, shell: false });
    expect(a.sent).toEqual([{ type: 'started', id: '1a' }]);

    run.child.stdout.emit('data', '✓ ok\n');
    run.child.emit('close', 0);
    expect(a.sent.slice(1)).toEqual([
      { type: 'output', text: '✓ ok\n' },
      { type: 'finished', code: 0, stopped: false, timedOut: false },
    ]);
  });

  it('never starts a process for a malformed or unknown request', () => {
    const { client, fire } = setup();
    const a = client();
    for (const data of [{ id: '1a; rm -rf ~' }, { id: '$(id)' }, { id: '1a', args: ['x'] }, 'ls', null, { id: '9z' }]) {
      fire('rsbd:checks:run', data, a.client);
    }
    expect(spawned).toHaveLength(0);
    expect(a.sent).toEqual([
      ...Array(5).fill({ type: 'rejected', reason: 'invalid' }),
      { type: 'rejected', reason: 'unknown-exercise' },
    ]);
  });

  it('runs one check at a time; only the page that started it can stop it; a disconnect stops it', () => {
    const { client, fire } = setup();
    const a = client();
    const b = client();
    fire('rsbd:checks:run', { id: '1a' }, a.client);
    fire('rsbd:checks:run', { id: '2b' }, b.client);
    expect(spawned).toHaveLength(1);
    expect(b.sent).toEqual([{ type: 'rejected', reason: 'busy' }]);

    fire('rsbd:checks:stop', {}, b.client);
    expect(spawned[0].child.kill).not.toHaveBeenCalled();
    fire('vite:client:disconnect', undefined, a.client);
    expect(spawned[0].child.kill).toHaveBeenCalledTimes(1);
    expect(a.sent.at(-1)).toEqual({ type: 'finished', code: null, stopped: true, timedOut: false });

    fire('rsbd:checks:run', { id: '2b' }, b.client);
    expect(spawned).toHaveLength(2);
  });
});
