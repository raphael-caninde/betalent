import type { CdnRepository, UploadSignedUrlPayload } from '@/shared/api/cdn-repository'
import type {
  DeletePageImage,
  GetPageImageSignedUrlPayload,
  PageRepository,
  ShowPageParams,
  UpdatePagePayload,
  UpdatePagePublishPayload,
} from '../api/repository'

export interface PageService {
  show(params: ShowPageParams): ReturnType<PageRepository['show']>
  update(payload: UpdatePagePayload): ReturnType<PageRepository['update']>
  updatePagePublish(
    payload: UpdatePagePublishPayload,
  ): ReturnType<PageRepository['updatePagePublish']>
  unpublish(params: ShowPageParams): ReturnType<PageRepository['unpublish']>
  getFavImageSignedUrl(
    payload: GetPageImageSignedUrlPayload,
  ): ReturnType<PageRepository['getFavImageSignedUrl']>
  getSocialImageSignedUrl(
    payload: GetPageImageSignedUrlPayload,
  ): ReturnType<PageRepository['getSocialImageSignedUrl']>
  listPages(params: ShowPageParams): ReturnType<PageRepository['listPages']>
  uploadSignedUrl(payload: UploadSignedUrlPayload): ReturnType<CdnRepository['uploadSignedUrl']>
  deletePageFavImage(params: DeletePageImage): ReturnType<PageRepository['deletePageFavImage']>
  deletePageSocialImage(
    params: DeletePageImage,
  ): ReturnType<PageRepository['deletePageSocialImage']>
}

export class PageServiceImpl implements PageService {
  private pageRepository
  private cdnRepository

  constructor(args: {
    pageRepository: PageRepository
    cdnRepository: CdnRepository
  }) {
    this.pageRepository = args.pageRepository
    this.cdnRepository = args.cdnRepository
  }

  show(params: ShowPageParams) {
    return this.pageRepository.show(params)
  }

  update(payload: UpdatePagePayload) {
    return this.pageRepository.update(payload)
  }

  updatePagePublish(payload: UpdatePagePublishPayload) {
    return this.pageRepository.updatePagePublish(payload)
  }

  unpublish(params: ShowPageParams) {
    return this.pageRepository.unpublish(params)
  }

  getFavImageSignedUrl(payload: GetPageImageSignedUrlPayload) {
    return this.pageRepository.getFavImageSignedUrl(payload)
  }

  getSocialImageSignedUrl(payload: GetPageImageSignedUrlPayload) {
    return this.pageRepository.getSocialImageSignedUrl(payload)
  }

  listPages(payload: ShowPageParams) {
    return this.pageRepository.listPages(payload)
  }

  uploadSignedUrl(payload: UploadSignedUrlPayload) {
    return this.cdnRepository.uploadSignedUrl(payload)
  }

  deletePageFavImage(params: ShowPageParams) {
    return this.pageRepository.deletePageFavImage(params)
  }

  deletePageSocialImage(params: ShowPageParams) {
    return this.pageRepository.deletePageSocialImage(params)
  }
}
