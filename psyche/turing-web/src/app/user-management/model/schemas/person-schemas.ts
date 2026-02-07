import { z } from 'zod';

const fullNameSchema = z
  .string()
  .trim()
  .nonempty({ message: 'auth.validations.emptyField' });

const emailSchema = z
  .string()
  .nonempty({ message: 'auth.validations.emptyField' })
  .email({ message: 'auth.validations.emailInvalid' });

const roleSchema = z
  .string()
  .nonempty({ message: 'auth.validations.requiredPermission' });

export const personSchema = z.object({
  fullName: fullNameSchema,
  email: emailSchema,
  roles: roleSchema,
});

export type PersonFormData = z.infer<typeof personSchema>;
