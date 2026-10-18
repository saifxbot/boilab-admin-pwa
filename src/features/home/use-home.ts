'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { client, unwrap } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

export type HomeSectionSummary = components['schemas']['HomeSectionSummaryDto'];
export type HomeSectionDetail = components['schemas']['HomeSectionDetailDto'];
export type HomeSectionList =
  components['schemas']['HomeSectionListResponseDto'];
export type CreateHomeSectionInput =
  components['schemas']['CreateHomeSectionDto'];
export type UpdateHomeSectionInput =
  components['schemas']['UpdateHomeSectionDto'];
export type HomeSectionType = CreateHomeSectionInput['type'];
export type HomeSectionStatus = NonNullable<UpdateHomeSectionInput['status']>;
export type HomeSectionVisibility = NonNullable<
  UpdateHomeSectionInput['visibility']
>;

export const SECTION_TYPES: HomeSectionType[] = [
  'FEATURED',
  'EDITORS_PICK',
  'CUSTOM',
];
export const SECTION_STATUSES: HomeSectionStatus[] = [
  'ACTIVE',
  'INACTIVE',
  'ARCHIVED',
];
export const SECTION_VISIBILITIES: HomeSectionVisibility[] = [
  'PUBLIC',
  'AUTHENTICATED',
];

const KEY = ['admin', 'home-sections'] as const;

export function useHomeSections() {
  return useQuery({
    queryKey: KEY,
    queryFn: async (): Promise<HomeSectionList> => {
      const res = await client.GET('/api/v1/admin/home-sections');
      return unwrap<HomeSectionList>(res);
    },
  });
}

export function useHomeSection(sectionId: string | null) {
  return useQuery({
    queryKey: [...KEY, 'detail', sectionId],
    enabled: !!sectionId,
    queryFn: async (): Promise<HomeSectionDetail> => {
      const res = await client.GET('/api/v1/admin/home-sections/{sectionId}', {
        params: { path: { sectionId: sectionId as string } },
      });
      return unwrap<HomeSectionDetail>(res);
    },
  });
}

export function useCreateHomeSection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (
      body: CreateHomeSectionInput,
    ): Promise<HomeSectionDetail> => {
      const res = await client.POST('/api/v1/admin/home-sections', { body });
      return unwrap<HomeSectionDetail>(res);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateHomeSection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      id: string;
      revision: number;
      body: UpdateHomeSectionInput;
    }): Promise<HomeSectionDetail> => {
      const res = await client.PATCH(
        '/api/v1/admin/home-sections/{sectionId}',
        {
          params: { path: { sectionId: vars.id } },
          body: vars.body,
          headers: { 'If-Match': `"${vars.revision}"` },
        },
      );
      return unwrap<HomeSectionDetail>(res);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useSetHomeSectionBooks() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      id: string;
      bookIds: string[];
    }): Promise<HomeSectionDetail> => {
      const res = await client.PUT(
        '/api/v1/admin/home-sections/{sectionId}/books',
        {
          params: { path: { sectionId: vars.id } },
          body: { bookIds: vars.bookIds },
        },
      );
      return unwrap<HomeSectionDetail>(res);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
