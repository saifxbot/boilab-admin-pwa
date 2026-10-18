'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ApiError } from '@/lib/api/client';
import {
  SECTION_STATUSES,
  SECTION_TYPES,
  SECTION_VISIBILITIES,
  useCreateHomeSection,
  useUpdateHomeSection,
  type HomeSectionStatus,
  type HomeSectionSummary,
  type HomeSectionType,
  type HomeSectionVisibility,
} from './use-home';

const selectClass =
  'h-9 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400';

export function HomeSectionFormDialog({
  editing,
  onClose,
}: {
  editing: HomeSectionSummary | 'new';
  onClose: () => void;
}) {
  const isNew = editing === 'new';
  const create = useCreateHomeSection();
  const update = useUpdateHomeSection();

  const [key, setKey] = useState(isNew ? '' : editing.key);
  const [title, setTitle] = useState(isNew ? '' : editing.title);
  const [type, setType] = useState<HomeSectionType>(
    isNew ? 'FEATURED' : (editing.type as HomeSectionType),
  );
  const [locale, setLocale] = useState(isNew ? 'en' : editing.locale);
  const [visibility, setVisibility] = useState<HomeSectionVisibility>(
    isNew ? 'PUBLIC' : (editing.visibility as HomeSectionVisibility),
  );
  const [status, setStatus] = useState<HomeSectionStatus>(
    isNew ? 'ACTIVE' : (editing.status as HomeSectionStatus),
  );
  const [displayOrder, setDisplayOrder] = useState(
    isNew ? 0 : editing.displayOrder,
  );
  const [error, setError] = useState<string | null>(null);

  const pending = create.isPending || update.isPending;

  const submit = async () => {
    setError(null);
    if (!title.trim() || (isNew && !key.trim())) {
      setError('Key and title are required.');
      return;
    }
    try {
      if (isNew) {
        await create.mutateAsync({
          key: key.trim(),
          title: title.trim(),
          type,
          locale,
          visibility,
          status,
          displayOrder,
        });
      } else {
        await update.mutateAsync({
          id: editing.id,
          revision: editing.revision,
          body: {
            title: title.trim(),
            locale,
            visibility,
            status,
            displayOrder,
          },
        });
      }
      onClose();
    } catch (e) {
      const err = e as ApiError;
      setError(
        err.code === 'CONFLICT'
          ? 'A section with this key already exists.'
          : (err.message ?? 'Save failed.'),
      );
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isNew ? 'New section' : 'Edit section'}</DialogTitle>
          <DialogDescription>
            {isNew
              ? 'Create a home-page merchandising section.'
              : `Editing ${editing.title}`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="key">Key</Label>
            <Input
              id="key"
              placeholder="featured-this-week"
              value={key}
              disabled={!isNew}
              onChange={(e) => setKey(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="type">Type</Label>
              <select
                id="type"
                className={selectClass}
                value={type}
                disabled={!isNew}
                onChange={(e) => setType(e.target.value as HomeSectionType)}
              >
                {SECTION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="locale">Locale</Label>
              <Input
                id="locale"
                value={locale}
                onChange={(e) => setLocale(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="visibility">Visibility</Label>
              <select
                id="visibility"
                className={selectClass}
                value={visibility}
                onChange={(e) =>
                  setVisibility(e.target.value as HomeSectionVisibility)
                }
              >
                {SECTION_VISIBILITIES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                className={selectClass}
                value={status}
                onChange={(e) => setStatus(e.target.value as HomeSectionStatus)}
              >
                {SECTION_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="displayOrder">Display order</Label>
              <Input
                id="displayOrder"
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
              />
            </div>
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onClose} disabled={pending}>
              Cancel
            </Button>
            <Button onClick={submit} disabled={pending}>
              {pending ? 'Saving…' : isNew ? 'Create' : 'Save'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
