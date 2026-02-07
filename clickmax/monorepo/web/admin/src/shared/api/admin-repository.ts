import { createAdminApi } from '@clickmax/admin-sdk'
import { adminHttpClient } from '@/shared/api/http-client'

export const adminRepository = createAdminApi(adminHttpClient)
