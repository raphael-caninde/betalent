import { createTemisApi } from '@clickmax/temis-sdk'
import { temisHttpClient } from '@/shared/api/http-client'

export const temisRepository = createTemisApi(temisHttpClient)
