'use client';

import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';

export interface Option {
  id: string;
  label: string;
}

export function MultiSelect({
  options,
  value,
  onChange,
  placeholder = 'Search…',
  loading,
  emptyText = 'No options',
}: {
  options: Option[];
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  loading?: boolean;
  emptyText?: string;
}) {
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return options;
    return options.filter((o) => o.label.toLowerCase().includes(needle));
  }, [options, q]);

  const toggle = (id: string) => {
    onChange(
      value.includes(id) ? value.filter((v) => v !== id) : [...value, id],
    );
  };

  const selectedLabels = options
    .filter((o) => value.includes(o.id))
    .map((o) => o.label);

  return (
    <div className="rounded-md border border-neutral-300">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-t-md border-b border-neutral-200 px-3 py-2 text-sm placeholder:text-neutral-400 focus-visible:outline-none"
      />
      <div className="max-h-40 overflow-y-auto p-1">
        {loading ? (
          <p className="px-2 py-2 text-sm text-neutral-400">Loading…</p>
        ) : filtered.length === 0 ? (
          <p className="px-2 py-2 text-sm text-neutral-400">{emptyText}</p>
        ) : (
          filtered.map((o) => {
            const checked = value.includes(o.id);
            return (
              <label
                key={o.id}
                className={cn(
                  'flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-neutral-50',
                  checked && 'bg-neutral-50',
                )}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(o.id)}
                />
                {o.label}
              </label>
            );
          })
        )}
      </div>
      {selectedLabels.length > 0 && (
        <p className="border-t border-neutral-200 px-3 py-2 text-xs text-neutral-500">
          {selectedLabels.join(', ')}
        </p>
      )}
    </div>
  );
}
