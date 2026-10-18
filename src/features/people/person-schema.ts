import { z } from 'zod';

export const personFormSchema = z.object({
  name: z.string().min(1, 'Required').max(200),
  sortName: z.string().max(200).optional(),
  bio: z.string().max(5000).optional(),
  website: z
    .string()
    .url('Must be a valid URL')
    .max(500)
    .optional()
    .or(z.literal('')),
  isActive: z.boolean(),
});

export type PersonFormValues = z.infer<typeof personFormSchema>;
