import { t } from 'i18next';
import { z } from 'zod';

export const profileFormSchema = z.object({
  fullName: z.string().trim().nonempty(t('settings.profile.validations.name')),
  email: z.string().email(t('settings.profile.validations.email')),
  phone: z
    .string()
    .optional()
    .transform((val) => val?.replace(/\D/g, ''))
    .refine((val) => !val || val.length === 11, {
      message: t('settings.profile.validations.phone'),
    }),
});

export type ProfileRegisterSchema = z.infer<typeof profileFormSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, t('settings.profile.changePassword.validations.currentPassword'))
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]).+$/,
        {
          message: t(
            'settings.profile.changePassword.validations.wrongPassword',
          ),
        },
      ),
    newPassword: z
      .string()
      .nonempty(
        t('settings.profile.changePassword.validations.newPassword.required'),
      )
      .min(8, t('settings.profile.changePassword.validations.newPassword.min'))
      .regex(/[a-z]/, {
        message: t(
          'settings.profile.changePassword.validations.newPassword.missingLowercase',
        ),
      })
      .regex(/[0-9]/, {
        message: t(
          'settings.profile.changePassword.validations.newPassword.missingNumber',
        ),
      })
      .regex(/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/, {
        message: t(
          'settings.profile.changePassword.validations.newPassword.missingSpecialCharacter',
        ),
      })
      .regex(/[A-Z]/, {
        message: t(
          'settings.profile.changePassword.validations.newPassword.missingUppercase',
        ),
      }),
    confirmPassword: z
      .string()
      .min(
        8,
        t(
          'settings.profile.changePassword.validations.confirmPassword.required',
        ),
      ),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: t(
      'settings.profile.changePassword.validations.confirmPassword.mismatch',
    ),
    path: ['confirmPassword'],
  });

export type ChangePasswordSchema = z.infer<typeof changePasswordSchema>;
