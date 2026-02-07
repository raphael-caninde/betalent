import { createAffiliatesApi } from '@clickmax/affiliates-sdk'
import { affiliatesHttpClient } from '@/shared/api/http-client'

export const affiliatesRepository = createAffiliatesApi(affiliatesHttpClient)
