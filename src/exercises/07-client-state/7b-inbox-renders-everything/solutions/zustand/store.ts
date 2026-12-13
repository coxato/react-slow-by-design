import { createContext, useContext } from 'react';
import { createStore, useStore, type StoreApi } from 'zustand';
import { getMailbox, type Email, type MailFolder } from '@shared/data';

export interface MailState {
  /** Normalized: emails by id, plus their order. */
  emailIds: string[];
  emails: Record<string, Email>;
  folderId: MailFolder['id'];
  openId: string | null;
  /** A set as an object: one key per selected id. */
  selected: Record<string, true>;
  openFolder: (folderId: MailFolder['id']) => void;
  openEmail: (id: string) => void;
  toggleSelected: (id: string) => void;
  clearSelection: () => void;
  markSelectedAsRead: () => void;
}

/** Replaces only the emails that change. Every other email keeps its reference. */
function markRead(emails: Record<string, Email>, ids: string[]): Record<string, Email> {
  const next = { ...emails };
  for (const id of ids) if (!next[id].read) next[id] = { ...next[id], read: true };
  return next;
}

/** A store per mount (not a module-level `create()`), so each run of the exercise starts fresh. */
export function createMailStore() {
  const mailbox = getMailbox();
  return createStore<MailState>()((set) => ({
    emailIds: mailbox.map((email) => email.id),
    emails: Object.fromEntries(mailbox.map((email) => [email.id, email])),
    folderId: 'inbox',
    openId: null,
    selected: {},
    openFolder: (folderId) => set({ folderId, openId: null, selected: {} }),
    openEmail: (id) => set((state) => ({ openId: id, emails: markRead(state.emails, [id]) })),
    toggleSelected: (id) =>
      set((state) => {
        const selected = { ...state.selected };
        if (selected[id]) delete selected[id];
        else selected[id] = true;
        return { selected };
      }),
    clearSelection: () => set({ selected: {} }),
    markSelectedAsRead: () => set((state) => ({ emails: markRead(state.emails, Object.keys(state.selected)), selected: {} })),
  }));
}

export const MailStoreContext = createContext<StoreApi<MailState> | null>(null);

/**
 * Zustand's `useStore` for the store of this mount. The component re-renders when the
 * selected value changes (`Object.is`). For derived arrays or objects, wrap the selector in `useShallow`.
 */
export function useMailStore<T>(selector: (state: MailState) => T): T {
  const store = useContext(MailStoreContext);
  if (!store) throw new Error('useMailStore must be used inside <MailStoreContext>.');
  return useStore(store, selector);
}
