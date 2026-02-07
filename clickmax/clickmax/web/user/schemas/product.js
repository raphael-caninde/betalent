import { z } from 'zod'

const ProductSchema = {
  create: z.object({
    name: z.string().min('1', 'name'),
    currency: z.string({
      required_error: 'currency',
    }),
    originalPrice: z.number().min('1', 'originalPrice'),
    paymentConfig: z
      .object({
        credit: z.object({
          active: z.boolean(),
          installments: z.number().optional(),
        }),
        pix: z.object({
          active: z.boolean(),
        }),
        boleto: z.object({
          active: z.boolean(),
        }),
        recurrenceType: z.string(),
        trial: z.boolean(),
        recurrence: z
          .object({
            duration: z.number().default(12),
            tolerancePeriod: z.number().default(1),
            frequency: z.string().default('monthly'),
            gracePeriod: z.number().optional(),
            interval: z.number(),
          })
          .nullable(),
      })
      .superRefine((data, ctx) => {
        if (data.recurrenceType === 'signature') {
          const recurrence = data.recurrence || {}
          if (recurrence.frequency === undefined) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message:
                'frequency',
              path: ['recurrence', 'frequency'],
            })
          }

          if (recurrence.interval === undefined) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message:
                'interval',
              path: ['recurrence', 'interval'],
            })
          }

          if (data.trial) {
            if (recurrence.gracePeriod === undefined) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'gracePeriod',
                path: ['recurrence', 'gracePeriod'],
              })
            }
          } else {
            if (recurrence.gracePeriod === undefined) {
              recurrence.gracePeriod = 0
              data.recurrence = recurrence
            }
          }
        }
      }),
  }),

  createDeliverable: z.object({
    title: z.string().min('3', 'title'),
    description: z.string().min('3', 'description'),
  }),

  links: z.object({
    title: z.string().min('3', 'title'),
    url: z.string().min('3', 'url'),
  }),

  membersArea: z.object({
    platform: z.string().min('3', 'platform'),
    productId: z.string().min('3', 'productId'),
    tokens: z.object({
      apiKey: z.string().min('3', 'token'),
      apiSecret: z.string().optional(),
      url: z.string().optional(),
    }),
    adminAccess: z.object({
      email: z.string().min('3', 'email'),
      link: z.string().min('3', 'link'),
      password: z.string().min('3', 'password'),
    })
  }),

  membersAreaIntern: z.object({
    courseIds: z.array(z.string()),
  }),

  event: z.object({
    startDate: z.string().min('3', 'startDate'),
    startTime: z.string().min('3', 'startTime'),
    endDate: z.string().min('3', 'endDate'),
    endTime: z.string().min('3', 'endTime'),
    urlOnlineEvents: z.string().min('3', 'url'),
  }),

  deliveryEmail: z.object({
    bodyText: z.string().min('3', 'bodyText'),
    buttonText: z.string().min('3', 'buttonText'),
    urlDeliveryEmail: z.string().min('3', 'urlDeliveryEmail'),
  }),

  edit: {
    internal: z.object({
      name: z.string().min('1', 'name'),
      type: z.string({
        required_error: 'type',
      }),
      description: z.string().min('1', 'description'),
      country: z.string({
        required_error: 'country',
      }),
      language: z.string({
        required_error: 'language',
      }),
      currency: z.string({
        required_error: 'currency',
      }),
      originalPrice: z.number().min('1', 'originalPrice'),
      newPrice: z.number().optional(),
      supportEmail: z.string().min('1', 'supportEmail'),
      limitToRefund: z.number({
        required_error: 'limitToRefund',
      }),
      paymentConfig: z
        .object({
          credit: z.object({
            active: z.boolean(),
            installments: z.number().optional(),
          }),
          pix: z.object({
            active: z.boolean(),
          }),
          boleto: z.object({
            active: z.boolean(),
          }),
          recurrenceType: z.string(),
          trial: z.boolean(),
          recurrence: z
            .object({
              duration: z.number().default(12),
              tolerancePeriod: z.number().default(1),
              frequency: z.string().default('monthly'),
              gracePeriod: z.number().optional(),
              interval: z.number(),
            })
            .nullable(),
        })
        .superRefine((data, ctx) => {
          if (data.recurrenceType === 'signature') {
            const recurrence = data.recurrence || {}
            if (recurrence.frequency === undefined) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message:
                  'frequency',
                path: ['recurrence', 'frequency'],
              })
            }

            if (recurrence.interval === undefined) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message:
                  'interval',
                path: ['recurrence', 'interval'],
              })
            }

            if (data.trial) {
              if (recurrence.gracePeriod === undefined) {
                ctx.addIssue({
                  code: z.ZodIssueCode.custom,
                  message: 'gracePeriod',
                  path: ['recurrence', 'gracePeriod'],
                })
              }
            } else {
              if (recurrence.gracePeriod === undefined) {
                recurrence.gracePeriod = 0
                data.recurrence = recurrence
              }
            }
          }
        }),
    }),

    external: z.object({
      name: z.string().min('1', 'name'),
      type: z.string({
        required_error: 'type',
      }),
      description: z.string().min('3', 'description'),
      country: z.string({
        required_error: 'country',
      }),
      language: z.string({
        required_error: 'language',
      }),
      externalUrl: z.string().url({
        message: 'externalUrl must be a valid URL',
      }),
      currency: z.string({
        required_error: 'currency',
      }),
      originalPrice: z.number().min('1', 'originalPrice'),
      newPrice: z.number().optional(),
    }),
  },
}

export default ProductSchema
