'use client';

import { useQuery } from '@tanstack/react-query';
import { client, unwrap } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

export type AuditLogSummary = components['schemas']['AuditLogSummaryDto'];
export type AuditLogDetail = components['schemas']['AuditLogDetailDto'];
export type AuditList = components['schemas']['AuditListResponseDto'];

export const ACTOR_TYPES = ['USER', 'STAFF', 'SYSTEM'] as const;
export type ActorType = (typeof ACTOR_TYPES)[number];

export interface AuditFilters {
  actorType?: ActorType;
  action?: string;
  resourceType?: string;
  page?: number;
}

const KEY = ['admin', 'audit-logs'] as const;

export function useAuditLogs(filters: AuditFilters) {
  return useQuery({
    queryKey: [...KEY, 'list', filters],
    queryFn: async (): Promise<AuditList> => {
      const res = await client.GET('/api/v1/admin/audit-logs', {
        params: {
          query: {
            actorType: filters.actorType || undefined,
            action: filters.action || undefined,
            resourceType: filters.resourceType || undefined,
            page: filters.page || undefined,
          } as never,
        },
      });
      return unwrap<AuditList>(res);
    },
    placeholderData: (prev) => prev,
  });
}

export function useAuditLogDetail(id: string | null) {
  return useQuery({
    queryKey: [...KEY, 'detail', id],
    enabled: !!id,
    queryFn: async (): Promise<AuditLogDetail> => {
      const res = await client.GET('/api/v1/admin/audit-logs/{auditId}', {
        params: { path: { auditId: id as string } },
      });
      return unwrap<AuditLogDetail>(res);
    },
  });
}
