import { createCrmApi } from '@clickmax/crm-sdk'
import { crmHttpClient } from './http-client'

export const crmRepository = createCrmApi(crmHttpClient)
