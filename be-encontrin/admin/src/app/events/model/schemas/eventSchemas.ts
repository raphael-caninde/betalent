import { z } from 'zod';

const MAX_FILE_SIZE = 3 * 1024 * 1024;

const ACCEPTED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
];

export const eventSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().min(2, 'Título é obrigatório'),
  description: z.string().min(1, 'Descrição é obrigatória'),
  link: z
    .string()
    .transform((val) => (val === '' ? undefined : val))
    .optional()
    .refine((val) => !val || z.string().url().safeParse(val).success, {
      message: 'Link inválido',
    }),

  startDate: z
    .any()
    .refine(
      (value) => !!value && typeof value === 'object' && 'calendar' in value,
      {
        message: 'Data de início inválida',
      },
    ),
  endDate: z
    .any()
    .refine(
      (value) => !!value && typeof value === 'object' && 'calendar' in value,
      {
        message: 'Data de término inválida',
      },
    ),

  categoryId: z.string().uuid(),

  postalCode: z.string().min(1, 'CEP é obrigatório'),
  address: z.string().min(1, 'Endereço é obrigatório'),
  neighborhood: z.string().min(1, 'Bairro é obrigatório'),
  city: z.string().min(1, 'Cidade é obrigatória'),
  country: z.string().min(1, 'País é obrigatório'),
  state: z.string().min(1, 'Estado é obrigatório'),

  limit: z
    .number({ invalid_type_error: 'Limite deve ser um número' })
    .min(1, 'Limite mínimo de 1'),

  isActive: z.boolean(),
  isFeatured: z.boolean(),

  latitude: z.number({ invalid_type_error: 'Latitude deve ser um número' }),

  longitude: z.number({ invalid_type_error: 'Longitude deve ser um número' }),

  image: z.union([
    z.string(),
    z
      .array(z.any())
      .refine((files) => files.length === 1, {
        message: 'Selecione uma imagem',
      })
      .refine((files) => files[0]?.size <= MAX_FILE_SIZE, {
        message: 'A imagem deve ter no máximo 3MB',
      })
      .refine((files) => ACCEPTED_IMAGE_TYPES.includes(files[0]?.type), {
        message: 'Formato de imagem não suportado',
      }),
  ]),
});

export type EventSchema = z.infer<typeof eventSchema>;
