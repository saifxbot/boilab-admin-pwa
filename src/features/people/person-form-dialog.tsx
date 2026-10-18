'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { personFormSchema, type PersonFormValues } from './person-schema';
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
  useCreatePerson,
  useUpdatePerson,
  type PersonItem,
  type PersonKind,
} from './use-people';

export function PersonFormDialog({
  kind,
  singular,
  editing,
  onClose,
}: {
  kind: PersonKind;
  singular: string;
  editing: PersonItem | 'new';
  onClose: () => void;
}) {
  const isNew = editing === 'new';
  const create = useCreatePerson(kind);
  const update = useUpdatePerson(kind);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PersonFormValues>({
    resolver: zodResolver(personFormSchema),
    defaultValues: isNew
      ? { name: '', sortName: '', bio: '', website: '', isActive: true }
      : {
          name: editing.name,
          sortName: editing.sortName ?? '',
          bio: editing.bio ?? '',
          website: editing.website ?? '',
          isActive: editing.isActive,
        },
  });

  const pending = create.isPending || update.isPending;
  const apiError = (create.error ?? update.error) as ApiError | null;

  const onSubmit = handleSubmit((values) => {
    const sortName = values.sortName?.trim() || null;
    const bio = values.bio?.trim() || null;
    const website = values.website?.trim() || null;
    const run = isNew
      ? create.mutateAsync({
          name: values.name.trim(),
          sortName: sortName ?? undefined,
          bio: bio ?? undefined,
          website: website ?? undefined,
        })
      : update.mutateAsync({
          id: editing.id,
          revision: editing.revision,
          body: {
            name: values.name.trim(),
            sortName,
            bio,
            website,
            isActive: values.isActive,
          },
        });
    void run.then(onClose).catch(() => undefined);
  });

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isNew ? `New ${singular}` : `Edit ${singular}`}
          </DialogTitle>
          <DialogDescription>
            {isNew
              ? `Add a ${singular} to the catalog.`
              : `Editing ${editing.name}`}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Name</Label>
            <Input id="name" {...register('name')} />
            {errors.name && (
              <p className="text-xs text-red-600">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sortName">Sort name</Label>
            <Input
              id="sortName"
              placeholder="Surname, Given"
              {...register('sortName')}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="website">Website</Label>
            <Input
              id="website"
              placeholder="https://…"
              {...register('website')}
            />
            {errors.website && (
              <p className="text-xs text-red-600">{errors.website.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="bio">Bio</Label>
            <textarea
              id="bio"
              rows={3}
              className="flex w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm shadow-sm placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
              {...register('bio')}
            />
          </div>

          {!isNew && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...register('isActive')} />
              Active
            </label>
          )}

          {apiError && (
            <p className="text-xs text-red-600">
              {apiError.code === 'CONFLICT'
                ? `A ${singular} with this name already exists.`
                : apiError.message}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? 'Saving…' : isNew ? 'Create' : 'Save'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
