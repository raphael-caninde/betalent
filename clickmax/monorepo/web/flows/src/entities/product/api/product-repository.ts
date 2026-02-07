import { createProductsApi } from '@clickmax/products-sdk'
import { productsHttpClient } from '@/shared/api/http-client'

export const productRepository = createProductsApi(productsHttpClient)
