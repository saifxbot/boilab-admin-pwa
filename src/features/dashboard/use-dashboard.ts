'use client';

import { useQuery } from '@tanstack/react-query';
import { client, unwrap } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

export type AdminDashboard = components['schemas']['AdminDashboardDto'];

export function useDashboard() {
  return useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: async (): Promise<AdminDashboard> => {
      const res = await client.GET('/api/v1/admin/dashboard');
      return unwrap<AdminDashboard>(res);
    },
  });
}
