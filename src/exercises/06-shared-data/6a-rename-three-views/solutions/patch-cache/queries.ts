import { queryOptions } from '@tanstack/react-query';
import { fetchMe, fetchUser, fetchUsers, type UserFilters } from './api';

/**
 * Every people key in one place. Keys are nested, so one prefix reaches a
 * whole group: `userKeys.all` matches every list and every detail.
 */
export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (filters: UserFilters) => [...userKeys.lists(), filters] as const,
  details: () => [...userKeys.all, 'detail'] as const,
  detail: (userId: string) => [...userKeys.details(), userId] as const,
};

export const meKey = ['me'] as const;

export const meQuery = () => queryOptions({ queryKey: meKey, queryFn: fetchMe });

export const usersQuery = (filters: UserFilters) => queryOptions({ queryKey: userKeys.list(filters), queryFn: () => fetchUsers(filters) });

export const userQuery = (userId: string) => queryOptions({ queryKey: userKeys.detail(userId), queryFn: () => fetchUser(userId) });
