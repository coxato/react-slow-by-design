import { configureStore, createEntityAdapter, createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import type { Instrument, PriceUpdate } from './api';
import { changePercent } from './format';

/** Instruments stored by id (`ids` + `entities`), with ready-made reducers and selectors. */
const instrumentsAdapter = createEntityAdapter<Instrument>();

const instrumentsSlice = createSlice({
  name: 'instruments',
  initialState: instrumentsAdapter.getInitialState({ loaded: false }),
  reducers: {
    /** The first snapshot, from the server. From now on, this slice owns the live data. */
    snapshotLoaded(state, action: PayloadAction<Instrument[]>) {
      instrumentsAdapter.setAll(state, action.payload);
      state.loaded = true;
    },
    /** A batch of price updates. Only the touched entities get new objects; `ids` stays the same. */
    pricesUpdated(state, action: PayloadAction<PriceUpdate[]>) {
      instrumentsAdapter.updateMany(
        state,
        action.payload.map(({ id, price }) => ({ id, changes: { price } })),
      );
    },
  },
});

export const { snapshotLoaded, pricesUpdated } = instrumentsSlice.actions;

export function makeStore() {
  return configureStore({
    reducer: { instruments: instrumentsSlice.reducer },
    // 2,000 entities: skip the dev-only checks that walk the whole state on every action.
    middleware: (getDefault) => getDefault({ immutableCheck: false, serializableCheck: false }),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];

export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();

// Selectors ----------------------------------------------------------------

export const { selectIds: selectInstrumentIds, selectById: selectInstrumentById, selectAll: selectAllInstruments } =
  instrumentsAdapter.getSelectors((state: RootState) => state.instruments);

export const selectLoaded = (state: RootState) => state.instruments.loaded;

const SHOWN = 5;

/** Memoized: recomputed only when an entity changed, not on every render. */
export const selectTopMovers = createSelector([selectAllInstruments], (instruments) => {
  const sorted = [...instruments].sort((a, b) => changePercent(b) - changePercent(a));
  return { gainers: sorted.slice(0, SHOWN), losers: sorted.slice(-SHOWN).reverse() };
});

export interface SectorSummary {
  sector: string;
  count: number;
  averageChange: number;
  advancing: number;
}

export const selectSectorTotals = createSelector([selectAllInstruments], (instruments): SectorSummary[] => {
  const bySector = new Map<string, SectorSummary>();
  for (const instrument of instruments) {
    const summary = bySector.get(instrument.sector) ?? { sector: instrument.sector, count: 0, averageChange: 0, advancing: 0 };
    const change = changePercent(instrument);
    summary.averageChange = (summary.averageChange * summary.count + change) / (summary.count + 1);
    summary.count += 1;
    if (change > 0) summary.advancing += 1;
    bySector.set(instrument.sector, summary);
  }
  return [...bySector.values()].sort((a, b) => a.sector.localeCompare(b.sector));
});
