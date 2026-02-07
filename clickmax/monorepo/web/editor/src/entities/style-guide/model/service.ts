import type { CreateStyleGuideBody } from '@clickmax/editor-sdk'
import type { StyleGuideRepository } from '../api/repository'

export interface StyleGuideService {
  list(): ReturnType<StyleGuideRepository['list']>
  create(payload: CreateStyleGuideBody): ReturnType<StyleGuideRepository['create']>
}

export class StyleGuideServiceImpl implements StyleGuideService {
  private repository
  constructor(args: { repository: StyleGuideRepository }) {
    this.repository = args.repository
  }

  list() {
    return this.repository.list()
  }

  create(payload: CreateStyleGuideBody) {
    return this.repository.create(payload)
  }
}
