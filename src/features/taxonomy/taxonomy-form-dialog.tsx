'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { taxonomyFormSchema, type TaxonomyFormValues } from './taxonomy-schema';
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
  useCreateTaxonomy,
  useUpdateTaxonomy,
  type TaxonomyItem,
  type TaxonomyKind,
} from './use-taxonomy';

export function TaxonomyFormDialog({
  kind,
  singular,
  editing,
  onClose,
}: {
  kind: TaxonomyKind;
  singular: string;
  editing: TaxonomyItem | 'new';
  onClose: () => void;
}) {
  const isNew = editing === 'new';
  const create = useCreateTaxonomy(kind);
  const update = useUpdateTaxonomy(kind);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TaxonomyFormValues>({
    resolver: zodResolver(taxonomyFormSchema),
    defaultValues: isNew
      ? { name: '', description: '', displayOrder: 0, isActive: true }
      : {
          name: editing.name,
          description: editing.description ?? '',
          displayOrder: editing.displayOrder,
          isActive: editing.isActive,
        },
  });

  const pending = create.isPending || update.isPending;
  const apiError = (create.error ?? update.error) as ApiError | null;

  const onSubmit = handleSubmit((values) => {
    const description = values.description?.trim() || null;
    const run = isNew
      ? create.mutateAsync({
          name: values.name.trim(),
          description: description ?? undefined,
          displayOrder: values.displayOrder,
        })
      : update.mutateAsync({
          id: editing.id,
          revision: editing.revision,
          body: {
            name: values.name.trim(),
            description,
            displayOrder: values.displayOrder,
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
            <Label htmlFor="description">Description</Label>
            <Input id="description" {...register('description')} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="displayOrder">Display order</Label>
            <Input
              id="displayOrder"
              type="number"
              min={0}
              {...register('displayOrder', { valueAsNumber: true })}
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
