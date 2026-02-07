import { createTemisApi } from '@clickmax/temis-sdk'
import { temisHttpClient } from './http-client'

export const temisRepository = createTemisApi(temisHttpClient)
