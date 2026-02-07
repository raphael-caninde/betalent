import { createFunnelsApi } from '@clickmax/funnels-sdk'
import { funnelBuilderHttpClient } from './http-client'

export const funnelBuilderRepository = createFunnelsApi(funnelBuilderHttpClient)
