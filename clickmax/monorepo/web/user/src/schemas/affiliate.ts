import { z } from 'zod'

const CreateOrUpdateConfigSchema = {
  create: z.object({
    about: z.string().optional(),
    config: z
      .object({
        assets: z.array(z.string()),
        cloakers: z.array(z.string()),
        flows: z.array(z.string()),
        funnels: z.array(z.string()),
        offers: z.array(
          z.object({
            commission: z.number(),
            offerId: z.string(),
          }),
        ),
        pages: z.array(z.string()),
      })
      .optional(),
    description: z.string().optional(),
    isActive: z.boolean().default(true),
    isBuyerDataAllowed: z.boolean().default(false),
    isEditableProject: z.boolean().default(false),
    isManualApproval: z.boolean().default(false),
    isNotificationAllowed: z.boolean().default(false),
    isOnMarketplace: z.boolean().default(false),
    mainOffer: z.string().optional(),
    supportEmail: z.string().email(),
  }),
}

export default CreateOrUpdateConfigSchema
