import { queryOptions } from '@tanstack/react-query';
import { fetchInstruments, instrumentsKey, type Instrument } from './api';

/** The board, stored by id: one update replaces one entry, every other entry keeps its reference. */
export interface InstrumentBoard {
  ids: string[];
  byId: Record<string, Instrument>;
}

export const instrumentsQuery = queryOptions({
  queryKey: instrumentsKey,
  queryFn: async (): Promise<InstrumentBoard> => {
    const instruments = await fetchInstruments();
    return {
      ids: instruments.map((instrument) => instrument.id),
      byId: Object.fromEntries(instruments.map((instrument) => [instrument.id, instrument])),
    };
  },
  staleTime: Infinity,
});

/** New prices for some instruments. Keeps `ids` and every untouched entry as they are. */
export function applyPrices(board: InstrumentBoard, prices: Map<string, number>): InstrumentBoard {
  const byId = { ...board.byId };
  for (const [id, price] of prices) {
    const instrument = byId[id];
    if (instrument) byId[id] = { ...instrument, price };
  }
  return { ids: board.ids, byId };
}

export const allInstruments = (board: InstrumentBoard): Instrument[] => board.ids.map((id) => board.byId[id]);
