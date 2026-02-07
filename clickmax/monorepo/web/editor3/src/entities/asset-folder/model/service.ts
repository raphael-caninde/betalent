import type { CreateFolderBody, ListFoldersParams, UpdateFolderBody } from '@clickmax/editor-sdk'
import type { AssetFolderRepository } from '../api/repository'

export interface AssetFolderService {
  list(dto: ListFoldersParams): ReturnType<AssetFolderRepository['list']>
  create(payload: CreateFolderBody): ReturnType<AssetFolderRepository['create']>
  update(folderId: string, payload: UpdateFolderBody): ReturnType<AssetFolderRepository['update']>
  delete(id: string): ReturnType<AssetFolderRepository['delete']>
}

export class AssetFolderServiceImpl implements AssetFolderService {
  private repository: AssetFolderRepository

  constructor(args: { repository: AssetFolderRepository }) {
    this.repository = args.repository
  }

  list(dto: ListFoldersParams) {
    return this.repository.list(dto)
  }

  create(payload: CreateFolderBody) {
    return this.repository.create(payload)
  }

  delete(id: string) {
    return this.repository.delete(id)
  }

  update(folderId: string, payload: UpdateFolderBody) {
    return this.repository.update(folderId, payload)
  }
}
