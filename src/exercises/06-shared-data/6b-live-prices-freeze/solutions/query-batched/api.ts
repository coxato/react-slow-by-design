import { apiFetch, type PriceStream, type PriceUpdate } from '@shared/api';
import type { Instrument } from '@shared/data';

export type { Instrument, PriceStream, PriceUpdate };

export const instrumentsKey = ['instruments'] as const;

export async function fetchInstruments(): Promise<Instrument[]> {
  const page = await apiFetch<{ items: Instrument[] }>('/instruments');
  return page.items;
}
