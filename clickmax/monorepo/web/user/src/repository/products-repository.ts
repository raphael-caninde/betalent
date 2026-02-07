import { createProductsApi } from '@clickmax/products-sdk'
import { productHttpClient } from '@/shared/api/http-client'

export const productsRepository = createProductsApi(productHttpClient)
