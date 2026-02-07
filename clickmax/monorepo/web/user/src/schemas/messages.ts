import { z } from 'zod'

const MessagesSchema = {
  whatsAppConfig: z.object({
    name: z.string().min(1, 'nameRequired').max(255, 'nameTooLong'),
    scheduledDate: z.string().optional(),
    scheduledHour: z.string().optional(),
    scheduledMinute: z.string().optional(),
    isDraft: z.boolean(),
  }),
  whatsAppDelay: z.object({
    delayMessage: z.number().min(0).max(15).optional(),
    delayTyping: z.number().optional(),
  }),
  createSettingsEmail: z
    .object({
      name: z.string().min(1, 'name'),
      domainId: z.string().min(1, 'domainId'),
      domainName: z.string().min(1, 'domainName'),
      fromEmail: z.string().min(1, 'fromEmail'),
      replyToEmail: z.string().optional(),
      confirmationPersonalNote: z.string().optional(),
    })
    .superRefine(({ fromEmail, domainName }, ctx) => {
      if (!fromEmail.endsWith(`@${domainName}`)) {
        ctx.addIssue({
          code: 'custom',
          message: 'fromEmail',
          path: ['fromEmail'],
        })
      }
    }),
  emailConfig: z.object({
    name: z.string().min(1, 'name'),
    email: z.string().min(1, 'email'),
  }),
  emailNameConfig: z.object({
    name: z.string().min(1, 'nameRequired').max(255, 'nameTooLong'),
  }),
  emailCreate: z.object({
    name: z.string().min(1, 'name'),
    emailSubject: z.string().min(1, 'emailSubject'),
    postmarkId: z.string().min(1, 'postmarkId'),
    isDraft: z.boolean(),
  }),
  emailEdit: z.object({
    emailSenderSignatureId: z.string().min(1, 'emailSenderSignatureId'),
    isDraft: z.boolean(),
  }),
}

export default MessagesSchema
