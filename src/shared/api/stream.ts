import { createRandom } from '../data/random';
import { getInstruments, type Instrument } from '../data/instruments';

export interface PriceUpdate {
  id: string;
  price: number;
}

export interface PriceMessage {
  seq: number;
  updates: PriceUpdate[];
}

export interface PriceStreamOptions {
  seed?: number;
  /** About how many messages per second. Default 200. */
  messagesPerSecond?: number;
  /** Each message carries 1..max updates. Default 10. */
  maxUpdatesPerMessage?: number;
  instruments?: readonly Instrument[];
}

export interface PriceStream {
  /** Starts the stream on the first subscriber and stops it after the last one leaves. */
  subscribe(callback: (message: PriceMessage) => void): () => void;
  /** The latest price sent for an instrument (or its starting price). */
  latest(id: string): number;
  /** Total number of price updates sent so far. */
  updatesSent(): number;
  /** Changes the speed while the stream runs (about this many messages per second). */
  setMessagesPerSecond(messagesPerSecond: number): void;
}

const TICK_MS = 10;

let lastCreated: PriceStream | undefined;

/**
 * The stream created most recently. Checks use it to compare the screen with
 * `latest(id)`: an exercise creates its own stream when it mounts.
 */
export function lastPriceStream(): PriceStream | undefined {
  return lastCreated;
}

/**
 * A fake live price feed. It is timer-based (no real WebSocket), so Vitest
 * fake timers can drive it in tests.
 */
export function createPriceStream({
  seed = 42,
  messagesPerSecond = 200,
  maxUpdatesPerMessage = 10,
  instruments = getInstruments(),
}: PriceStreamOptions = {}): PriceStream {
  const random = createRandom(seed);
  const prices = new Map(instruments.map((instrument) => [instrument.id, instrument.price]));
  const ids = instruments.map((instrument) => instrument.id);
  const subscribers = new Set<(message: PriceMessage) => void>();
  let messagesPerTick = (messagesPerSecond * TICK_MS) / 1000;
  let timer: ReturnType<typeof setInterval> | undefined;
  let carry = 0;
  let seq = 0;
  let sent = 0;

  function nextMessage(): PriceMessage {
    const count = 1 + Math.floor(random() * maxUpdatesPerMessage);
    const updates: PriceUpdate[] = [];
    for (let i = 0; i < count; i++) {
      const id = ids[Math.floor(random() * ids.length)];
      const previous = prices.get(id) ?? 0;
      const price = Math.max(0.01, Math.round(previous * (1 + (random() - 0.5) * 0.004) * 100) / 100);
      prices.set(id, price);
      updates.push({ id, price });
    }
    sent += updates.length;
    return { seq: ++seq, updates };
  }

  function tick() {
    carry += messagesPerTick;
    while (carry >= 1) {
      carry -= 1;
      const message = nextMessage();
      subscribers.forEach((callback) => callback(message));
    }
  }

  const stream: PriceStream = {
    subscribe(callback) {
      subscribers.add(callback);
      if (!timer) timer = setInterval(tick, TICK_MS);
      return () => {
        subscribers.delete(callback);
        if (subscribers.size === 0 && timer) {
          clearInterval(timer);
          timer = undefined;
        }
      };
    },
    latest(id) {
      return prices.get(id) ?? Number.NaN;
    },
    updatesSent() {
      return sent;
    },
    setMessagesPerSecond(next) {
      messagesPerTick = (next * TICK_MS) / 1000;
    },
  };
  lastCreated = stream;
  return stream;
}
