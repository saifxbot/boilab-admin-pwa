'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { client, unwrap } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

export type UserSummary = components['schemas']['UserSummaryDto'];
export type UserDetail = components['schemas']['UserDetailDto'];
export type UserList = components['schemas']['UserListResponseDto'];

export const USER_STATUSES = [
  'ACTIVE',
  'SUSPENDED',
  'DISABLED',
  'DELETED',
] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

export interface UserFilters {
  status?: UserStatus;
  q?: string;
  sort?: 'newest' | 'recently_seen' | 'email';
  page?: number;
}

const KEY = ['admin', 'users'] as const;

export function useUsers(filters: UserFilters) {
  return useQuery({
    queryKey: [...KEY, 'list', filters],
    queryFn: async (): Promise<UserList> => {
      const res = await client.GET('/api/v1/admin/users', {
        params: {
          query: {
            status: filters.status || undefined,
            q: filters.q || undefined,
            sort: filters.sort || undefined,
            page: filters.page || undefined,
          } as never,
        },
      });
      return unwrap<UserList>(res);
    },
    placeholderData: (prev) => prev,
  });
}

export function useUserDetail(id: string | null) {
  return useQuery({
    queryKey: [...KEY, 'detail', id],
    enabled: !!id,
    queryFn: async (): Promise<UserDetail> => {
      const res = await client.GET('/api/v1/admin/users/{userId}', {
        params: { path: { userId: id as string } },
      });
      return unwrap<UserDetail>(res);
    },
  });
}

export function useSuspendUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      id: string;
      reason?: string;
      suspendedUntil?: string;
    }): Promise<UserDetail> => {
      const res = await client.POST('/api/v1/admin/users/{userId}/suspend', {
        params: { path: { userId: vars.id } },
        body: {
          reason: vars.reason || undefined,
          suspendedUntil: vars.suspendedUntil || undefined,
        },
      });
      return unwrap<UserDetail>(res);
    },
    onSuccess: (data) => {
      void qc.invalidateQueries({ queryKey: [...KEY, 'list'] });
      void qc.setQueryData([...KEY, 'detail', data.id], data);
    },
  });
}

export function useUnsuspendUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string): Promise<UserDetail> => {
      const res = await client.POST('/api/v1/admin/users/{userId}/unsuspend', {
        params: { path: { userId: id } },
      });
      return unwrap<UserDetail>(res);
    },
    onSuccess: (data) => {
      void qc.invalidateQueries({ queryKey: [...KEY, 'list'] });
      void qc.setQueryData([...KEY, 'detail', data.id], data);
    },
  });
}
