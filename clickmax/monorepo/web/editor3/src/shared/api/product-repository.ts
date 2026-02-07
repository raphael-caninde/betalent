import type { AxiosResponse } from 'axios'
import type { CacheRequestConfig } from 'axios-cache-interceptor'
import type { HttpClient } from './http-client'

export type Offer = {
  id: string
  name: string
  hash: string
  isMain: boolean
  currency: string
  originalPrice: number
  type: string
  status: string
  createdAt: string
  externalUrl: string
  thumbnail: string
  newPrice: number
  isRecurrent?: boolean
}

export type Product = {
  id: string
  name: string
  productType: string
  offers: Array<Offer>
}

export interface ListProductsPayload {
  projectId: string
}

export type ListProductsResponse = Array<Product>

export type CreateProductPayload = {
  projectId: string
  name: string
  productType: string
  externalUrl?: string
  currency: string
  originalPrice: number
}

export type CreateProductResponse = {
  product: Product
  offer: Offer
}

export interface ProductRepository {
  list(
    payload: ListProductsPayload,
    config?: CacheRequestConfig,
  ): Promise<AxiosResponse<ListProductsResponse, void>>
  create(payload: CreateProductPayload): Promise<AxiosResponse<CreateProductResponse>>
}

export class ProductRepositoryImpl implements ProductRepository {
  private httpClient

  constructor(args: { httpClient: HttpClient }) {
    this.httpClient = args.httpClient
  }

  list(payload: ListProductsPayload, config?: CacheRequestConfig) {
    return this.httpClient.get<ListProductsResponse>(`/products?projectId=${payload.projectId}`, {
      ...config,
      id: 'list-products',
    })
  }

  create(payload: CreateProductPayload) {
    return this.httpClient.post<CreateProductResponse>('/products', payload, {
      cache: {
        update: {
          'list-products': 'delete',
        },
      },
    })
  }
}
