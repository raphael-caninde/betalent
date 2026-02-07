import { z } from 'zod';

export const categorySchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().min(1, 'Nome é obrigatório.'),
  icon: z.string().min(1, 'Ícone é obrigatório.'),
});

export type CategorySchema = z.infer<typeof categorySchema>;
