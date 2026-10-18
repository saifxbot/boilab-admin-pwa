import { z } from 'zod';

export const taxonomyFormSchema = z.object({
  name: z.string().min(1, 'Required').max(120),
  description: z.string().max(2000).optional(),
  displayOrder: z.number().int().min(0),
  isActive: z.boolean(),
});

export type TaxonomyFormValues = z.infer<typeof taxonomyFormSchema>;
