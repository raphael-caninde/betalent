import { httpErrors } from '@fastify/sensible'
import type { FastifyBaseLogger } from 'fastify'
import { createApi } from 'unsplash-js'
import { Env } from '../util/environment.js'
import type { GetPhotosQuerySchema } from './models.js'

export class UnsplashService {
  private unsplash = createApi({
    accessKey: Env.CLICKMAX_UNSPLASH_ACCESS_KEY,
  })

  async getPhotos(dto: GetPhotosQuerySchema, log: FastifyBaseLogger | null) {
    const response = await this.unsplash.search.getPhotos(dto)

    if (response.type === 'error') {
      log?.error(response, 'Error fetching data from Unsplash')
      throw httpErrors.internalServerError('Error fetching data from Unsplash')
    }

    return {
      total: response.response.total,
      pages: response.response.total_pages,
      images: response.response.results.map((result) => ({
        id: result.id,
        thumb: result.urls.thumb,
        full: result.urls.full,
      })),
    }
  }
}
