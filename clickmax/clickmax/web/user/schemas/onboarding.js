import { z } from 'zod'

const checkPlatforms = ['ticto', 'eduzz', 'hotmart', 'perfectpay', 'pagar.me', 'monetizze', 'kiwify']

const OnboardingSchema = {
  checkout: z.object({
    checkoutLink: z.string().min('1')
      .superRefine((checkoutLink, ctx) => {
        if (!checkPlatforms.some(platform => checkoutLink.includes(platform))) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `As plataformas suportadas são: ${checkPlatforms.join(', ')}`,
          })
        }
      }),
  }),
  webhook: z.object({
    token: z.string().min('1'),
    apiTokens: z.string().optional(),
    clientId: z.string().optional(),
    clientSecret: z.string().optional(),
  }),
}
export default OnboardingSchema
