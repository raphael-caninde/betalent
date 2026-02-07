import type { AxiosResponse, AxiosStatic } from 'axios'
import type { CacheRequestConfig } from 'axios-cache-interceptor'

export interface UploadSignedUrlPayload {
  signedUrl: string
  file: File
}

export interface CdnRepository {
  uploadSignedUrl(
    payload: UploadSignedUrlPayload,
    config?: CacheRequestConfig,
  ): Promise<AxiosResponse<File, void>>
}

export interface GetSignedUrlResponse {
  signedUrl: string
  finalUrl: string
}

export class CdnRepositoryImpl implements CdnRepository {
  private httpClient

  constructor(args: { httpClient: AxiosStatic }) {
    this.httpClient = args.httpClient
  }

  uploadSignedUrl(payload: UploadSignedUrlPayload, config?: CacheRequestConfig) {
    return this.httpClient.put(payload.signedUrl, payload.file, {
      ...config,
      withCredentials: false,
      headers: {
        'Content-Type': payload.file.type,
      },
    })
  }
}
