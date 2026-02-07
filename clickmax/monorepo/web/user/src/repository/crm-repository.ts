import { createCrmApi } from '@clickmax/crm-sdk'
import { crmHttpClient } from '@/shared/api/http-client'

export const crmRepository = createCrmApi(crmHttpClient)
