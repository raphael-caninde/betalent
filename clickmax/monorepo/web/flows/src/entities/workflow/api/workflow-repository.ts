import { createFlowsApi } from '@clickmax/flows-sdk'
import { workflowHttpClient } from '@/shared/api/http-client'

export const workflowRepository = createFlowsApi(workflowHttpClient)
