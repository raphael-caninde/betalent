import type { AxiosInstance, AxiosResponse } from 'axios'
import { toQueryParams } from '@/shared/lib/format-helpers'
import type { IconCollection } from '../model/types'

export interface IconRepository {
  getByCollectionName(
    queryParams: Prettify<CollectionParams>,
  ): Promise<AxiosResponse<IconCollection, void>>
}

export interface CollectionParams {
  prefix: string
}

export class IconifyRepositoryImpl implements IconRepository {
  private httpClient

  constructor(args: { httpClient: AxiosInstance }) {
    this.httpClient = args.httpClient
  }

  async getByCollectionName(queryParams: Prettify<CollectionParams>) {
    const queryParamsToString = toQueryParams(queryParams)

    return this.httpClient.get<IconCollection>(`collection?${queryParamsToString}`)
  }
}
