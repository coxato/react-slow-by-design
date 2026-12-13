/**
 * Dev-server side of the "Run checks" button: runs `scripts/check.ts <id>` and streams its output
 * to the page that asked. Only in `npm run dev` (never in a build or the online demo).
 *
 * Security: the page sends only an exercise id. It must match EXERCISE_ID_PATTERN and be an
 * exercise folder on disk; the command, its arguments and its environment are fixed here, and it
 * runs without a shell. One run at a time, at most 10 minutes, stopped when its page disconnects.
 * Vite's WebSocket only accepts this app's own pages (token check; keep
 * `legacy.skipWebSocketTokenCheck` off).
 */
import { spawn, type ChildProcess } from 'node:child_process';
import path from 'node:path';
import type { Plugin, WebSocketClient } from 'vite';
import {
  parseRunRequest,
  RUN_EVENT,
  STOP_EVENT,
  UPDATE_EVENT,
  type RunUpdate,
} from '../../src/app/checks/protocol.ts';
import { listExercises, ROOT } from './exercises.ts';

const CHECK_SCRIPT = path.join(ROOT, 'scripts/check.ts');
const MAX_RUN_MS = 10 * 60 * 1000;

interface Run {
  child: ChildProcess;
  client: WebSocketClient;
  stopped: boolean;
  timedOut: boolean;
  timer: ReturnType<typeof setTimeout>;
}

function send(client: WebSocketClient, update: RunUpdate) {
  client.send(UPDATE_EVENT, update);
}

export function checkRunner(): Plugin {
  return {
    name: 'rsbd:check-runner',
    apply: 'serve',
    configureServer(server) {
      let current: Run | null = null;

      const stop = (run: Run, reason: 'stopped' | 'timedOut') => {
        run[reason] = true;
        run.child.kill('SIGTERM');
      };

      server.ws.on(RUN_EVENT, (data: unknown, client: WebSocketClient) => {
        const request = parseRunRequest(
          data,
          listExercises().map((exercise) => exercise.id),
        );
        if ('reason' in request) return send(client, { type: 'rejected', reason: request.reason });
        if (current) return send(client, { type: 'rejected', reason: 'busy' });

        const child = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', CHECK_SCRIPT, request.id], {
          cwd: ROOT,
          env: { ...process.env, FORCE_COLOR: '1' },
          stdio: ['ignore', 'pipe', 'pipe'],
          shell: false,
          windowsHide: true,
        });
        const run: Run = { child, client, stopped: false, timedOut: false, timer: setTimeout(() => stop(run, 'timedOut'), MAX_RUN_MS) };
        current = run;
        send(client, { type: 'started', id: request.id });

        const forward = (chunk: string) => send(client, { type: 'output', text: chunk });
        child.stdout?.setEncoding('utf8').on('data', forward);
        child.stderr?.setEncoding('utf8').on('data', forward);
        child.on('error', (error) => forward(`\n${error.message}\n`));
        child.on('close', (code) => {
          clearTimeout(run.timer);
          if (current === run) current = null;
          send(client, { type: 'finished', code, stopped: run.stopped, timedOut: run.timedOut });
        });
      });

      server.ws.on(STOP_EVENT, (_data: unknown, client: WebSocketClient) => {
        if (current?.client === client) stop(current, 'stopped');
      });

      server.ws.on('vite:client:disconnect', (_data: unknown, client: WebSocketClient) => {
        if (current?.client === client) stop(current, 'stopped');
      });
    },
  };
}
