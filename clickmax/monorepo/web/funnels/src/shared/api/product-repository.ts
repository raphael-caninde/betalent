import { createProductsApi } from '@clickmax/products-sdk'
import { productHttpClient } from './http-client'

export const productRepository = createProductsApi(productHttpClient)
