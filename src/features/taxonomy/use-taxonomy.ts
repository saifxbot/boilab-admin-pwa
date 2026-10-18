'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { client, unwrap } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

export type TaxonomyKind = 'genres' | 'themes' | 'moods';

export type TaxonomyItem = components['schemas']['TaxonomyItemDto'];
export type TaxonomyList = components['schemas']['TaxonomyListResponseDto'];
export type CreateTaxonomyInput = components['schemas']['CreateTaxonomyDto'];
export type UpdateTaxonomyInput = components['schemas']['UpdateTaxonomyDto'];

export const TAXONOMY_LABELS: Record<TaxonomyKind, string> = {
  genres: 'Genres',
  themes: 'Themes',
  moods: 'Moods',
};

// All three taxonomy kinds share identical request/response schemas, so the
// generated literal path type for one kind describes them all.
type ListPath = '/api/v1/admin/genres';
type ItemPath = '/api/v1/admin/genres/{id}';
type ArchivePath = '/api/v1/admin/genres/{id}/archive';
type RestorePath = '/api/v1/admin/genres/{id}/restore';

const listPath = (kind: TaxonomyKind) => `/api/v1/admin/${kind}` as ListPath;
const itemPath = (kind: TaxonomyKind) =>
  `/api/v1/admin/${kind}/{id}` as ItemPath;

function key(kind: TaxonomyKind) {
  return ['admin', 'taxonomy', kind] as const;
}

export function useTaxonomy(
  kind: TaxonomyKind,
  filters: { q?: string; isActive?: boolean },
) {
  return useQuery({
    queryKey: [...key(kind), filters],
    queryFn: async (): Promise<TaxonomyList> => {
      const res = await client.GET(listPath(kind), {
        params: {
          query: {
            limit: 100,
            q: filters.q || undefined,
            isActive: filters.isActive,
          } as never,
        },
      });
      return unwrap<TaxonomyList>(res);
    },
  });
}

export function useCreateTaxonomy(kind: TaxonomyKind) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: CreateTaxonomyInput): Promise<TaxonomyItem> => {
      const res = await client.POST(listPath(kind), { body });
      return unwrap<TaxonomyItem>(res);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key(kind) }),
  });
}

export function useUpdateTaxonomy(kind: TaxonomyKind) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      id: string;
      revision: number;
      body: UpdateTaxonomyInput;
    }): Promise<TaxonomyItem> => {
      const res = await client.PATCH(itemPath(kind), {
        params: { path: { id: vars.id } },
        body: vars.body,
        headers: { 'If-Match': `"${vars.revision}"` },
      });
      return unwrap<TaxonomyItem>(res);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key(kind) }),
  });
}

export function useArchiveTaxonomy(kind: TaxonomyKind) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      id: string;
      restore: boolean;
    }): Promise<TaxonomyItem> => {
      const path = `/api/v1/admin/${kind}/{id}/${
        vars.restore ? 'restore' : 'archive'
      }` as ArchivePath | RestorePath;
      const res = await client.POST(path, {
        params: { path: { id: vars.id } },
      });
      return unwrap<TaxonomyItem>(res);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key(kind) }),
  });
}
