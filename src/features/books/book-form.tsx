'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import type { ApiError } from '@/lib/api/client';
import { useLanguages } from '@/features/languages/use-languages';
import { usePeople } from '@/features/people/use-people';
import { useTaxonomy } from '@/features/taxonomy/use-taxonomy';
import { bookFormSchema, type BookFormValues } from './book-form-schema';
import { MultiSelect } from './multi-select';
import { useCreateBook, useUpdateBook, type BookDetail } from './use-books';

const inputClass =
  'flex min-h-20 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm shadow-sm placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400';
const selectClass =
  'h-9 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400';

function toDateInput(value: string | null | undefined) {
  return value ? value.slice(0, 10) : '';
}

export function BookForm({ book }: { book?: BookDetail }) {
  const router = useRouter();
  const isEdit = !!book;

  const languages = useLanguages({});
  const authors = usePeople('authors', { isActive: true });
  const translators = usePeople('translators', { isActive: true });
  const genres = useTaxonomy('genres', { isActive: true });
  const themes = useTaxonomy('themes', { isActive: true });
  const moods = useTaxonomy('moods', { isActive: true });

  const create = useCreateBook();
  const update = useUpdateBook();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<BookFormValues>({
    resolver: zodResolver(bookFormSchema),
    defaultValues: book
      ? {
          title: book.title,
          subtitle: book.subtitle ?? '',
          originalTitle: book.originalTitle ?? '',
          description: book.description,
          sourceLanguageId: book.sourceLanguageId,
          readingLanguageId: book.readingLanguageId,
          originalPublicationDate: toDateInput(book.originalPublicationDate),
          authorIds: (book.authors ?? []).map((a) => a.id),
          translatorIds: (book.translators ?? []).map((t) => t.id),
          genreIds: (book.genres ?? []).map((g) => g.id),
          themeIds: (book.themes ?? []).map((t) => t.id),
          moodIds: (book.moods ?? []).map((m) => m.id),
        }
      : {
          title: '',
          subtitle: '',
          originalTitle: '',
          description: '',
          sourceLanguageId: '',
          readingLanguageId: '',
          originalPublicationDate: '',
          authorIds: [],
          translatorIds: [],
          genreIds: [],
          themeIds: [],
          moodIds: [],
        },
  });

  const pending = create.isPending || update.isPending;
  const apiError = (create.error ?? update.error) as ApiError | null;

  const langOptions = (languages.data?.data ?? []).map((l) => ({
    value: l.id,
    label: `${l.name} (${l.code})`,
  }));
  const authorOptions = (authors.data?.data ?? []).map((p) => ({
    id: p.id,
    label: p.name,
  }));
  const translatorOptions = (translators.data?.data ?? []).map((p) => ({
    id: p.id,
    label: p.name,
  }));
  const genreOptions = (genres.data?.data ?? []).map((t) => ({
    id: t.id,
    label: t.name,
  }));
  const themeOptions = (themes.data?.data ?? []).map((t) => ({
    id: t.id,
    label: t.name,
  }));
  const moodOptions = (moods.data?.data ?? []).map((t) => ({
    id: t.id,
    label: t.name,
  }));

  const onSubmit = handleSubmit((values) => {
    const common = {
      title: values.title.trim(),
      subtitle: values.subtitle?.trim() || undefined,
      originalTitle: values.originalTitle?.trim() || undefined,
      description: values.description.trim(),
      sourceLanguageId: values.sourceLanguageId,
      readingLanguageId: values.readingLanguageId,
      originalPublicationDate: values.originalPublicationDate || undefined,
      authorIds: values.authorIds,
      translatorIds: values.translatorIds,
      genreIds: values.genreIds,
      themeIds: values.themeIds,
      moodIds: values.moodIds,
    };

    if (isEdit && book) {
      update
        .mutateAsync({ bookId: book.id, revision: book.revision, body: common })
        .then(() => router.push(`/books/${book.id}`))
        .catch(() => undefined);
    } else {
      create
        .mutateAsync(common)
        .then((res) => router.push(`/books/${res.id}`))
        .catch(() => undefined);
    }
  });

  const backHref = isEdit && book ? `/books/${book.id}` : '/books';

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={backHref}
          className="inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-800"
        >
          <ArrowLeft className="h-4 w-4" />{' '}
          {isEdit ? 'Back to book' : 'Back to books'}
        </Link>
      </div>

      <h1 className="text-xl font-semibold">
        {isEdit ? `Edit ${book?.title}` : 'New book'}
      </h1>

      <form onSubmit={onSubmit} className="space-y-6">
        <Card className="space-y-4 p-6">
          <div className="space-y-1.5">
            <Label htmlFor="title">Title</Label>
            <Input id="title" {...register('title')} />
            {errors.title && (
              <p className="text-xs text-red-600">{errors.title.message}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="subtitle">Subtitle</Label>
              <Input id="subtitle" {...register('subtitle')} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="originalTitle">Original title</Label>
              <Input id="originalTitle" {...register('originalTitle')} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              rows={5}
              className={inputClass}
              {...register('description')}
            />
            {errors.description && (
              <p className="text-xs text-red-600">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="readingLanguageId">Reading language</Label>
              <select
                id="readingLanguageId"
                className={selectClass}
                {...register('readingLanguageId')}
              >
                <option value="">Select…</option>
                {langOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              {errors.readingLanguageId && (
                <p className="text-xs text-red-600">
                  {errors.readingLanguageId.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sourceLanguageId">Source language</Label>
              <select
                id="sourceLanguageId"
                className={selectClass}
                {...register('sourceLanguageId')}
              >
                <option value="">Select…</option>
                {langOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              {errors.sourceLanguageId && (
                <p className="text-xs text-red-600">
                  {errors.sourceLanguageId.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="originalPublicationDate">
                Original publication
              </Label>
              <Input
                id="originalPublicationDate"
                type="date"
                {...register('originalPublicationDate')}
              />
            </div>
          </div>
        </Card>

        <Card className="space-y-4 p-6">
          <h2 className="text-sm font-medium text-neutral-700">People</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Authors</Label>
              <Controller
                control={control}
                name="authorIds"
                render={({ field }) => (
                  <MultiSelect
                    options={authorOptions}
                    value={field.value}
                    onChange={field.onChange}
                    loading={authors.isLoading}
                    placeholder="Search authors…"
                  />
                )}
              />
              {errors.authorIds && (
                <p className="text-xs text-red-600">
                  {errors.authorIds.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>Translators</Label>
              <Controller
                control={control}
                name="translatorIds"
                render={({ field }) => (
                  <MultiSelect
                    options={translatorOptions}
                    value={field.value}
                    onChange={field.onChange}
                    loading={translators.isLoading}
                    placeholder="Search translators…"
                  />
                )}
              />
            </div>
          </div>
        </Card>

        <Card className="space-y-4 p-6">
          <h2 className="text-sm font-medium text-neutral-700">
            Classification
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label>Genres</Label>
              <Controller
                control={control}
                name="genreIds"
                render={({ field }) => (
                  <MultiSelect
                    options={genreOptions}
                    value={field.value}
                    onChange={field.onChange}
                    loading={genres.isLoading}
                    placeholder="Search genres…"
                  />
                )}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Themes</Label>
              <Controller
                control={control}
                name="themeIds"
                render={({ field }) => (
                  <MultiSelect
                    options={themeOptions}
                    value={field.value}
                    onChange={field.onChange}
                    loading={themes.isLoading}
                    placeholder="Search themes…"
                  />
                )}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Moods</Label>
              <Controller
                control={control}
                name="moodIds"
                render={({ field }) => (
                  <MultiSelect
                    options={moodOptions}
                    value={field.value}
                    onChange={field.onChange}
                    loading={moods.isLoading}
                    placeholder="Search moods…"
                  />
                )}
              />
            </div>
          </div>
        </Card>

        {apiError && (
          <p className="text-sm text-red-600">
            {apiError.code === 'CONFLICT'
              ? 'This change conflicts with the current version. Reload and try again.'
              : apiError.message}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" asChild>
            <Link href={backHref}>Cancel</Link>
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? 'Saving…' : isEdit ? 'Save changes' : 'Create book'}
          </Button>
        </div>
      </form>
    </div>
  );
}
