'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { TaxonomyView } from './taxonomy-view';
import { TAXONOMY_LABELS, type TaxonomyKind } from './use-taxonomy';

const KINDS: TaxonomyKind[] = ['genres', 'themes', 'moods'];

export function TaxonomyPage() {
  const [kind, setKind] = useState<TaxonomyKind>('genres');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Taxonomy</h1>
        <p className="text-sm text-neutral-500">
          Genres, themes, and moods used to classify books.
        </p>
      </div>

      <div className="flex gap-1 border-b border-neutral-200">
        {KINDS.map((k) => (
          <button
            key={k}
            onClick={() => setKind(k)}
            className={cn(
              '-mb-px border-b-2 px-4 py-2 text-sm font-medium',
              kind === k
                ? 'border-neutral-900 text-neutral-900'
                : 'border-transparent text-neutral-500 hover:text-neutral-800',
            )}
          >
            {TAXONOMY_LABELS[k]}
          </button>
        ))}
      </div>

      <TaxonomyView key={kind} kind={kind} />
    </div>
  );
}
