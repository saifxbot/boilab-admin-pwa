'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { client, unwrap } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';

export type PersonKind = 'authors' | 'translators';

export type PersonItem = components['schemas']['PersonItemDto'];
export type PersonList = components['schemas']['PersonListResponseDto'];
export type CreatePersonInput = components['schemas']['CreatePersonDto'];
export type UpdatePersonInput = components['schemas']['UpdatePersonDto'];

export const PERSON_LABELS: Record<PersonKind, string> = {
  authors: 'Authors',
  translators: 'Translators',
};

// Authors and translators share identical request/response schemas, so the
// generated literal path type for one kind describes both.
type ListPath = '/api/v1/admin/authors';
type ItemPath = '/api/v1/admin/authors/{id}';
type ArchivePath = '/api/v1/admin/authors/{id}/archive';
type RestorePath = '/api/v1/admin/authors/{id}/restore';

const listPath = (kind: PersonKind) => `/api/v1/admin/${kind}` as ListPath;
const itemPath = (kind: PersonKind) => `/api/v1/admin/${kind}/{id}` as ItemPath;

function key(kind: PersonKind) {
  return ['admin', 'people', kind] as const;
}

export function usePeople(
  kind: PersonKind,
  filters: { q?: string; isActive?: boolean },
) {
  return useQuery({
    queryKey: [...key(kind), filters],
    queryFn: async (): Promise<PersonList> => {
      const res = await client.GET(listPath(kind), {
        params: {
          query: {
            limit: 100,
            q: filters.q || undefined,
            isActive: filters.isActive,
          } as never,
        },
      });
      return unwrap<PersonList>(res);
    },
  });
}

export function useCreatePerson(kind: PersonKind) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: CreatePersonInput): Promise<PersonItem> => {
      const res = await client.POST(listPath(kind), { body });
      return unwrap<PersonItem>(res);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key(kind) }),
  });
}

export function useUpdatePerson(kind: PersonKind) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      id: string;
      revision: number;
      body: UpdatePersonInput;
    }): Promise<PersonItem> => {
      const res = await client.PATCH(itemPath(kind), {
        params: { path: { id: vars.id } },
        body: vars.body,
        headers: { 'If-Match': `"${vars.revision}"` },
      });
      return unwrap<PersonItem>(res);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key(kind) }),
  });
}

export function useArchivePerson(kind: PersonKind) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      id: string;
      restore: boolean;
    }): Promise<PersonItem> => {
      const path = `/api/v1/admin/${kind}/{id}/${
        vars.restore ? 'restore' : 'archive'
      }` as ArchivePath | RestorePath;
      const res = await client.POST(path, {
        params: { path: { id: vars.id } },
      });
      return unwrap<PersonItem>(res);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key(kind) }),
  });
}
