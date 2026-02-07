import { z } from 'zod';

const fullNameSchema = z
  .string()
  .trim()
  .nonempty({ message: 'auth.validations.emptyField' })
  .refine(
    (value) => {
      const words = value.trim().split(/\s+/);
      return words.length >= 2;
    },
    { message: 'auth.validations.emptyField' },
  );

const emailSchema = z
  .string()
  .nonempty({ message: 'auth.validations.emptyField' })
  .email({ message: 'auth.validations.emailInvalid' });

const passwordSchema = z
  .string()
  .nonempty({ message: 'auth.validations.emptyField' })
  .min(8, { message: 'auth.validations.passwordInvalid' })
  .regex(/[a-z]/, { message: 'auth.validations.passwordMissingLowercase' })
  .regex(/[0-9]/, { message: 'auth.validations.passwordMissingNumber' })
  .regex(/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/, {
    message: 'auth.validations.passwordMissingSpecialCharacter',
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export const registerSchema = z.object({
  fullName: fullNameSchema,
  email: emailSchema,
  password: passwordSchema,
  marketingEmails: z.boolean().optional(),
  termsAndPolicies: z.boolean(),
});
