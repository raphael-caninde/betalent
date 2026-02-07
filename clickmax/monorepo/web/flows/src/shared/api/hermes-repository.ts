import { createHermesApi } from '@clickmax/hermes-sdk'
import { hermesHttpClient } from '@/shared/api/http-client'

export const hermesRepository = createHermesApi(hermesHttpClient)
