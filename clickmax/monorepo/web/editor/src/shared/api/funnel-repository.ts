import type { CacheRequestConfig } from 'axios-cache-interceptor'
import type { HttpClient } from './http-client'

export interface UpdateProductFunnelPayload {
  pageId: string
  offerId: string | null
}

export class FunnelRepositoryImpl {
  private httpClient

  constructor(args: { httpClient: HttpClient }) {
    this.httpClient = args.httpClient
  }

  updateProductFunnel(payload: UpdateProductFunnelPayload, config?: CacheRequestConfig) {
    return this.httpClient.put(
      `/funnels/nodes/page/${payload.pageId}`,
      {
        offerId: payload.offerId,
      },
      {
        ...config,
      },
    )
  }
}
