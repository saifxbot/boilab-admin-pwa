'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { client, unwrap } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

export type FeedbackSummary = components['schemas']['FeedbackSummaryDto'];
export type FeedbackDetail = components['schemas']['FeedbackDetailDto'];
export type FeedbackList = components['schemas']['FeedbackListResponseDto'];
export type FeedbackCategoryList =
  components['schemas']['FeedbackCategoryListResponseDto'];

export const FEEDBACK_STATUSES = [
  'SUBMITTED',
  'UNDER_REVIEW',
  'ACCEPTED',
  'REJECTED',
  'FIXED',
  'RESOLVED',
  'WITHDRAWN',
] as const;
export type FeedbackStatus = (typeof FEEDBACK_STATUSES)[number];

export interface FeedbackFilters {
  status?: FeedbackStatus;
  sort?: 'newest' | 'oldest';
  page?: number;
}

const KEY = ['admin', 'feedback'] as const;

export function useFeedback(filters: FeedbackFilters) {
  return useQuery({
    queryKey: [...KEY, 'list', filters],
    queryFn: async (): Promise<FeedbackList> => {
      const res = await client.GET('/api/v1/admin/feedback', {
        params: {
          query: {
            status: filters.status || undefined,
            sort: filters.sort || undefined,
            page: filters.page || undefined,
          } as never,
        },
      });
      return unwrap<FeedbackList>(res);
    },
    placeholderData: (prev) => prev,
  });
}

export function useFeedbackDetail(id: string | null) {
  return useQuery({
    queryKey: [...KEY, 'detail', id],
    enabled: !!id,
    queryFn: async (): Promise<FeedbackDetail> => {
      const res = await client.GET('/api/v1/admin/feedback/{feedbackId}', {
        params: { path: { feedbackId: id as string } },
      });
      return unwrap<FeedbackDetail>(res);
    },
  });
}

export function useFeedbackCategories() {
  return useQuery({
    queryKey: [...KEY, 'categories'],
    queryFn: async (): Promise<FeedbackCategoryList> => {
      const res = await client.GET('/api/v1/admin/feedback-categories');
      return unwrap<FeedbackCategoryList>(res);
    },
    staleTime: 5 * 60_000,
  });
}

export type ModerationAction = 'accept' | 'reject' | 'resolve';

export function useModerateFeedback(action: ModerationAction) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      id: string;
      body: Record<string, unknown>;
    }): Promise<FeedbackDetail> => {
      const res = await client.POST(
        `/api/v1/admin/feedback/{feedbackId}/${action}` as '/api/v1/admin/feedback/{feedbackId}/accept',
        { params: { path: { feedbackId: vars.id } }, body: vars.body as never },
      );
      return unwrap<FeedbackDetail>(res);
    },
    onSuccess: (data) => {
      void qc.invalidateQueries({ queryKey: [...KEY, 'list'] });
      void qc.setQueryData([...KEY, 'detail', data.id], data);
    },
  });
}
