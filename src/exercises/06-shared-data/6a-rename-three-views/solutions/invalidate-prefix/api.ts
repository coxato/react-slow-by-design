import { apiFetch } from '@shared/api';
import type { User } from '@shared/data';

export type { User };

export interface UserPage {
  items: User[];
  total: number;
}

export interface UserFilters {
  /** Team name, or `null` for everyone. */
  team: string | null;
}

export const TEAMS = ['Platform', 'Growth', 'Payments', 'Design', 'Support', 'Data'];

export function fetchMe(): Promise<User> {
  return apiFetch<User>('/me');
}

export function fetchUsers(filters: UserFilters): Promise<UserPage> {
  return apiFetch<UserPage>('/users', { query: { team: filters.team } });
}

export function fetchUser(userId: string): Promise<User> {
  return apiFetch<User>(`/users/${userId}`);
}

export type UserChanges = Pick<User, 'name' | 'title'>;

// Keep: the checks count the GET requests that follow a save (PATCH /api/users/:id).
export function updateUser(userId: string, changes: UserChanges): Promise<User> {
  return apiFetch<User>(`/users/${userId}`, { method: 'PATCH', body: changes });
}
