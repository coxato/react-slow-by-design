import { configureStore, createEntityAdapter, createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import { getMailbox, type Email, type MailFolder } from '@shared/data';

const emailsAdapter = createEntityAdapter<Email>();

interface UiState {
  folderId: MailFolder['id'];
  openId: string | null;
  selectedIds: string[];
}

const uiSlice = createSlice({
  name: 'ui',
  initialState: { folderId: 'inbox', openId: null, selectedIds: [] } as UiState,
  reducers: {
    folderOpened(state, action: PayloadAction<MailFolder['id']>) {
      state.folderId = action.payload;
      state.openId = null;
      state.selectedIds = [];
    },
    emailOpened(state, action: PayloadAction<string>) {
      state.openId = action.payload;
    },
    selectionToggled(state, action: PayloadAction<string>) {
      const id = action.payload;
      state.selectedIds = state.selectedIds.includes(id) ? state.selectedIds.filter((selected) => selected !== id) : [...state.selectedIds, id];
    },
    selectionCleared(state) {
      state.selectedIds = [];
    },
  },
});

export const { folderOpened, emailOpened, selectionToggled, selectionCleared } = uiSlice.actions;

const emailsSlice = createSlice({
  name: 'emails',
  initialState: emailsAdapter.getInitialState(),
  reducers: {
    markedAsRead(state, action: PayloadAction<string[]>) {
      emailsAdapter.updateMany(
        state,
        action.payload.map((id) => ({ id, changes: { read: true } })),
      );
    },
  },
  extraReducers: (builder) => {
    // Opening a message marks it as read.
    builder.addCase(emailOpened, (state, action) => {
      emailsAdapter.updateOne(state, { id: action.payload, changes: { read: true } });
    });
  },
});

export const { markedAsRead } = emailsSlice.actions;

export function makeStore() {
  return configureStore({
    reducer: { emails: emailsSlice.reducer, ui: uiSlice.reducer },
    preloadedState: {
      emails: emailsAdapter.setAll(emailsAdapter.getInitialState(), getMailbox()),
    },
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];

export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();

export const { selectAll: selectAllEmails, selectById: selectEmailById } = emailsAdapter.getSelectors((state: RootState) => state.emails);

// Selectors ----------------------------------------------------------------
// Rule: a selector used in a component returns an existing value, a primitive,
// or a memoized result. Never a fresh array or object on every call.

const selectFolderId = (state: RootState) => state.ui.folderId;

/**
 * The ids in the current folder. Recomputed when an email changes (marking one as read),
 * but `resultEqualityCheck` hands back the previous array when the ids are the same.
 */
export const selectFolderEmailIds = createSelector(
  [selectAllEmails, selectFolderId],
  (emails, folderId) => emails.filter((email) => email.folderId === folderId).map((email) => email.id),
  { memoizeOptions: { resultEqualityCheck: shallowEqual } },
);

/** Unread counts per folder. Recomputed only when the emails change, not when the selection does. */
export const selectUnreadByFolder = createSelector([selectAllEmails], (emails) => {
  const counts: Record<string, number> = {};
  for (const email of emails) {
    if (!email.read) counts[email.folderId] = (counts[email.folderId] ?? 0) + 1;
  }
  return counts;
});

/** A boolean per row: only the rows whose answer changes re-render. */
export const selectIsSelected = (state: RootState, id: string) => state.ui.selectedIds.includes(id);
export const selectIsOpen = (state: RootState, id: string) => state.ui.openId === id;
