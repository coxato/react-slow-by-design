import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import '@shared/i18n';
import { setExerciseDone } from '../progress';
import type { RunUpdate } from './protocol';
import { RunChecks } from './RunChecks';
import type { ChecksTransport } from './transport';

const ESC = String.fromCharCode(27);

function fakeTransport() {
  let listener: ((update: RunUpdate) => void) | null = null;
  let disconnect: (() => void) | null = null;
  const transport: ChecksTransport = {
    run: vi.fn(),
    stop: vi.fn(),
    subscribe: (next) => {
      listener = next;
      return () => (listener = null);
    },
    onDisconnect: (next) => {
      disconnect = next;
      return () => (disconnect = null);
    },
  };
  return {
    transport,
    emit: (update: RunUpdate) => act(() => listener?.(update)),
    disconnect: () => act(() => disconnect?.()),
  };
}

afterEach(() => setExerciseDone('2b', false));

describe('RunChecks', () => {
  it('is hidden without a dev server (online demo, tests)', () => {
    render(<RunChecks exerciseId="2b" transport={null} />);
    expect(screen.queryByRole('button', { name: /Run checks/ })).toBeNull();
  });

  it('runs the checks on open, streams the output and offers "Mark as done" when they pass', () => {
    const { transport, emit } = fakeTransport();
    render(<RunChecks exerciseId="2b" transport={transport} />);
    fireEvent.click(screen.getByRole('button', { name: /Run checks/ }));

    expect(transport.run).toHaveBeenCalledWith('2b');
    const dialog = screen.getByRole('dialog', { name: 'Checks · 2b' });
    expect(within(dialog).getByRole('status')).toHaveTextContent('Running…');

    emit({ type: 'started', id: '2b' });
    emit({ type: 'output', text: `${ESC}[32m✓${ESC}[39m the field shows exactly what was typed\n` });
    const log = within(dialog).getByRole('log');
    expect(log).toHaveTextContent('✓ the field shows exactly what was typed');
    expect(log.querySelector('.green')).toHaveTextContent('✓');

    emit({ type: 'finished', code: 0, stopped: false, timedOut: false });
    expect(within(dialog).getByRole('status')).toHaveTextContent('All goals reached!');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Mark as done' }));
    expect(within(dialog).queryByRole('button', { name: 'Mark as done' })).toBeNull();
  });

  it('stops a run, explains a rejected one and a lost connection', () => {
    const { transport, emit, disconnect } = fakeTransport();
    render(<RunChecks exerciseId="2b" transport={transport} />);
    fireEvent.click(screen.getByRole('button', { name: /Run checks/ }));
    const dialog = screen.getByRole('dialog');

    fireEvent.click(within(dialog).getByRole('button', { name: 'Stop' }));
    expect(transport.stop).toHaveBeenCalledTimes(1);
    emit({ type: 'finished', code: null, stopped: true, timedOut: false });
    expect(within(dialog).getByRole('status')).toHaveTextContent('Stopped.');

    fireEvent.click(within(dialog).getByRole('button', { name: 'Run again' }));
    expect(transport.run).toHaveBeenCalledTimes(2);
    emit({ type: 'rejected', reason: 'busy' });
    expect(within(dialog).getByRole('status')).toHaveTextContent('Other checks are running already');

    disconnect();
    expect(within(dialog).getByRole('status')).toHaveTextContent('Lost the connection');
    expect(within(dialog).getByRole('button', { name: 'Run again' })).toBeDisabled();

    fireEvent.click(within(dialog).getAllByRole('button', { name: 'Close' })[0]);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('stops the run when the dialog is closed while running', () => {
    const { transport } = fakeTransport();
    render(<RunChecks exerciseId="2b" transport={transport} />);
    fireEvent.click(screen.getByRole('button', { name: /Run checks/ }));
    fireEvent.click(within(screen.getByRole('dialog')).getAllByRole('button', { name: 'Close' })[0]);
    expect(transport.stop).toHaveBeenCalledTimes(1);
  });
});
