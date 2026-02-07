import type { ParseKeys } from 'i18next'
import { z } from 'zod'
import { currencies } from '@/shared/lib/constants'
import { frequencies, GracePeriodsEnum, Intervals } from '@/shared/model/charge'
import { offerTypes } from '@/shared/model/offer'
import { productUrlType } from '@/shared/model/product-url-type'
import { recurrenceTypes } from '@/shared/model/recurrence'

export const addProductSchema = z
  .object({
    name: z.string().min(1, 'addProduct.schema.name.required' as ParseKeys),
    externalUrl: z.string().optional(),
    type: z.enum(offerTypes, {
      required_error: 'addProduct.schema.type.required' as ParseKeys,
    }),
    currency: z.enum(currencies),
    productType: z.enum(productUrlType).default('internal'),
    originalPrice: z.number({
      required_error: 'addProduct.schema.price.required' as ParseKeys,
      invalid_type_error: 'addProduct.schema.price.invalid' as ParseKeys,
    }),
    paymentConfig: z.object({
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
      recurrenceType: z.enum(recurrenceTypes),
      trial: z.boolean(),
      recurrence: z
        .object({
          duration: z.number().default(12),
          tolerancePeriod: z.number().default(1),
          frequency: z.enum(frequencies).optional(),
          gracePeriod: z.nativeEnum(GracePeriodsEnum).default(0),
          interval: z.nativeEnum(Intervals).optional(),
        })
        .nullable(),
    }),
  })
  .superRefine(({ externalUrl, productType, originalPrice, paymentConfig }, ctx) => {
    const { recurrenceType, recurrence, trial } = paymentConfig

    if (productType === 'external') {
      if (!externalUrl) {
        return ctx.addIssue({
          path: ['externalUrl'],
          code: z.ZodIssueCode.custom,
          message: 'addProduct.schema.checkoutUrl.required' as ParseKeys,
        })
      }

      const urlRegex = /^(?!https?:\/\/)(?:www\.)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(?:\/[^\s]*)?$/i
      const isValid = urlRegex.test(externalUrl)

      if (!isValid) {
        return ctx.addIssue({
          path: ['externalUrl'],
          code: z.ZodIssueCode.custom,
          message: 'addProduct.schema.checkoutUrl.invalid' as ParseKeys,
        })
      }
    }

    if (originalPrice === undefined || originalPrice <= 0) {
      ctx.addIssue({
        path: ['originalPrice'],
        code: z.ZodIssueCode.custom,
        message: 'addProduct.schema.price.invalid' as ParseKeys,
      })
    }

    if (recurrenceType === 'signature') {
      if (!recurrence?.frequency) {
        ctx.addIssue({
          path: ['paymentConfig', 'recurrence', 'frequency'],
          code: z.ZodIssueCode.custom,
          message: 'addProduct.schema.paymentConfig.frequency.required' as ParseKeys,
        })
      }

      if (trial && recurrence?.gracePeriod === 0) {
        ctx.addIssue({
          path: ['paymentConfig', 'recurrence', 'gracePeriod'],
          code: z.ZodIssueCode.custom,
          message: 'addProduct.schema.paymentConfig.gracePeriod.required' as ParseKeys,
        })
      }
    }
  })
