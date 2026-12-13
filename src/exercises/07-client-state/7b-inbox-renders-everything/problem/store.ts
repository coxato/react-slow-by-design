import { configureStore, createEntityAdapter, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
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
