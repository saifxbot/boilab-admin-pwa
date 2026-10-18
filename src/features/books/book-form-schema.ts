import { z } from 'zod';

export const bookFormSchema = z.object({
  title: z.string().min(1, 'Required').max(300),
  subtitle: z.string().max(300).optional(),
  originalTitle: z.string().max(300).optional(),
  description: z.string().min(1, 'Required').max(10000),
  sourceLanguageId: z.string().min(1, 'Required'),
  readingLanguageId: z.string().min(1, 'Required'),
  originalPublicationDate: z.string().optional(),
  authorIds: z.array(z.string()).min(1, 'Select at least one author'),
  translatorIds: z.array(z.string()),
  genreIds: z.array(z.string()),
  themeIds: z.array(z.string()),
  moodIds: z.array(z.string()),
});

export type BookFormValues = z.infer<typeof bookFormSchema>;
