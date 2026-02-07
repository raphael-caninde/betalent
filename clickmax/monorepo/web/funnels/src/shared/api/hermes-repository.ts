import { createHermesApi } from '@clickmax/hermes-sdk'
import { hermesHttpClient } from './http-client'

export const hermesRepository = createHermesApi(hermesHttpClient)
