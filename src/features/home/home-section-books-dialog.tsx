'use client';

import { useMemo, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { ApiError } from '@/lib/api/client';
import { useBooks } from '@/features/books/use-books';
import {
  useHomeSection,
  useSetHomeSectionBooks,
  type HomeSectionDetail,
} from './use-home';

export function HomeSectionBooksDialog({
  sectionId,
  onClose,
}: {
  sectionId: string;
  onClose: () => void;
}) {
  const { data, isLoading, isError } = useHomeSection(sectionId);

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Manage books</DialogTitle>
          <DialogDescription>
            Choose and order the books shown in this section.
          </DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <p className="text-sm text-neutral-500">Loading…</p>
        ) : isError || !data ? (
          <p className="text-sm text-red-600">Failed to load section.</p>
        ) : (
          <BooksEditor section={data} onClose={onClose} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function BooksEditor({
  section,
  onClose,
}: {
  section: HomeSectionDetail;
  onClose: () => void;
}) {
  const catalog = useBooks({});
  const setBooks = useSetHomeSectionBooks();
  const [ids, setIds] = useState<string[]>(
    [...section.books]
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((b) => b.bookId),
  );
  const [error, setError] = useState<string | null>(null);

  const titleOf = useMemo(() => {
    const map = new Map<string, string>();
    for (const b of catalog.data?.data ?? []) map.set(b.id, b.title);
    return (id: string) => map.get(id) ?? id;
  }, [catalog.data]);

  const available = (catalog.data?.data ?? []).filter(
    (b) => !ids.includes(b.id),
  );

  const move = (index: number, delta: number) => {
    const next = [...ids];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setIds(next);
  };

  const save = async () => {
    setError(null);
    try {
      await setBooks.mutateAsync({ id: section.id, bookIds: ids });
      onClose();
    } catch (e) {
      setError((e as ApiError).message ?? 'Save failed.');
    }
  };

  return (
    <div className="space-y-4">
      <ul className="space-y-1.5">
        {ids.map((id, i) => (
          <li
            key={id}
            className="flex items-center gap-2 rounded-md border border-neutral-200 px-3 py-1.5 text-sm"
          >
            <span className="flex-1 truncate">{titleOf(id)}</span>
            <Button
              variant="ghost"
              size="sm"
              disabled={i === 0}
              onClick={() => move(i, -1)}
              aria-label={`Move ${titleOf(id)} up`}
            >
              ↑
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={i === ids.length - 1}
              onClick={() => move(i, 1)}
              aria-label={`Move ${titleOf(id)} down`}
            >
              ↓
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIds(ids.filter((x) => x !== id))}
              aria-label={`Remove ${titleOf(id)}`}
            >
              Remove
            </Button>
          </li>
        ))}
        {ids.length === 0 && (
          <li className="rounded-md border border-dashed border-neutral-300 px-3 py-4 text-center text-sm text-neutral-400">
            No books in this section yet.
          </li>
        )}
      </ul>

      <div className="space-y-1.5">
        <label
          htmlFor="addBook"
          className="text-sm font-medium text-neutral-700"
        >
          Add a book
        </label>
        <select
          id="addBook"
          aria-label="Add a book"
          className="h-9 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
          value=""
          onChange={(e) => {
            if (e.target.value) setIds([...ids, e.target.value]);
          }}
        >
          <option value="">Select a book…</option>
          {available.map((b) => (
            <option key={b.id} value={b.id}>
              {b.title}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}

      <div className="flex justify-end gap-2 pt-2">
        <Button
          variant="outline"
          onClick={onClose}
          disabled={setBooks.isPending}
        >
          Cancel
        </Button>
        <Button onClick={save} disabled={setBooks.isPending}>
          {setBooks.isPending ? 'Saving…' : 'Save books'}
        </Button>
      </div>
    </div>
  );
}
