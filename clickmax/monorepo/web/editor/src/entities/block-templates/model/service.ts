import type { ListBlockTemplatesParams } from '@clickmax/editor-sdk'
import type { BlockTemplatesRepository } from '../api/repository'

export interface BlockTemplateService {
  list(params: ListBlockTemplatesParams): ReturnType<BlockTemplatesRepository['list']>
}

export class BlockTemplatesServiceImpl implements BlockTemplateService {
  private blockTemplatesRepository

  constructor(args: { blockTemplateRepository: BlockTemplatesRepository }) {
    this.blockTemplatesRepository = args.blockTemplateRepository
  }

  list(payload: ListBlockTemplatesParams) {
    return this.blockTemplatesRepository.list(payload)
  }
}
