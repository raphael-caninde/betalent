import { DomainsApi } from '@/api'
import { z } from 'zod'

//

const CloakerSchema = {
  create: z.object({
    name: z.string().min('1', 'name'),
    domainId: z.string({
      required_error: 'domain'
    }).min('1'),
    route: z.string().min('1', 'url'),
    status: z.boolean().optional(),

    // update
    domainIdOriginal: z.string({
      required_error: 'domain'
    }).optional(),
    routeOriginal: z.string().optional(),

    // adPage
    adPageType: z.string().min(1, 'action'),
    adPageUrl: z.string().url('urlValidation').nullable().optional(),
    adPageId: z.string().nullable().optional(),
    disableRightClick: z.boolean().default(false),
    replaceBackButtonUrl: z.string().url('urlValidation').nullable().optional(),
    disableBackButton: z.any().default(true),
    blockWithoutUTM: z.boolean().default(false),
    clicks: z.boolean().default(false),
    fixDestinationLinkForRepeatedHits: z.boolean().default(false),

    // neutralPage
    neutralPageType: z.string().min(1, 'action'),
    neutralPageUrl: z.string().url('urlValidation').nullable().optional(),
    neutralPageId: z.string().nullable().optional(),
    clicksToForceNeutralPageUpTo: z.number().optional().nullable(),

    // filtersBody
    blockedCountries: z.array(
      z.object({
        name: z.string(),
        value: z.string(),
      })
    ).optional(),
    blockedOS: z.array(z.string()).optional(),
    blockedBrowsers: z.array(
      z.object({
        name: z.string(),
        value: z.string(),
      })
    ).optional(),
    blockedIPs: z.array(
      z.object({
        name: z.string(),
        value: z.string(),
      })
    ).optional(),
    blockedPlatforms: z.array(
      z.object({
        name: z.string(),
        value: z.string(),
      })
    ).optional(),
  })
    .refine(({ adPageType, adPageUrl }) => {
      const isNotPage = adPageType !== 'page'
      return isNotPage ? !!adPageUrl : true
    }, {
      message: 'url',
      path: ['adPageUrl']
    })
    .refine(({ adPageType, adPageId }) => {
      const isPage = adPageType === 'page'

      return isPage ? !!adPageId : true
    }, {
      message: 'action',
      path: ['adPageId']
    })
    .refine(({ neutralPageType, neutralPageUrl }) => {
      const IsNotPage = neutralPageType !== 'page'
      return IsNotPage ? !!neutralPageUrl : true
    }, {
      message: 'url',
      path: ['neutralPageUrl']
    })
    .refine(({ neutralPageType, neutralPageId }) => {
      const isPage = neutralPageType === 'page'

      return isPage ? !!neutralPageId : true
    }, {
      message: 'action',
      path: ['neutralPageId']
    })
    .superRefine(async ({ route, domainId, routeOriginal, domainIdOriginal }, ctx) => {
      if (route !== routeOriginal || domainId !== domainIdOriginal) {
        const data = await DomainsApi.verifyName({ domainId, slug: route })

        if (data.error) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'path',
            path: ['route'],
          })
        }
      }
    }),
}

export default CloakerSchema
