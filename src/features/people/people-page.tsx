'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { PeopleView } from './people-view';
import { PERSON_LABELS, type PersonKind } from './use-people';

const KINDS: PersonKind[] = ['authors', 'translators'];

export function PeoplePage() {
  const [kind, setKind] = useState<PersonKind>('authors');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">People</h1>
        <p className="text-sm text-neutral-500">
          Authors and translators credited on books.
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
            {PERSON_LABELS[k]}
          </button>
        ))}
      </div>

      <PeopleView key={kind} kind={kind} />
    </div>
  );
}
