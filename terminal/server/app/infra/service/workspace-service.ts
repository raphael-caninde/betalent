import { AlreadyExistsError, NotFoundError } from '~/server/errors'
import type { WorkspaceRepository } from '../repository/workspace-repository'
import type { Workspace } from '../../core/models/workspace-model'
import type { WorkspaceDTO } from '../../core/dto/workspace'
import slug from 'slug'

export class WorkspaceService {
  constructor(private readonly repository: WorkspaceRepository) {}

  async create(workspace: WorkspaceDTO) {
    const { name } = workspace
    const existing = await this.repository.getByName(name)
    if (existing) {
      throw new AlreadyExistsError('Workspace with this name already exists')
    }

    return await this.repository.create({ name, slug: slug(name) })
  }

  async delete(id: string) {
    return await this.repository.delete(id)
  }

  async getAll(): Promise<Workspace[]> {
    return await this.repository.getAll()
  }
  async getById(id: string): Promise<Workspace> {
    const workspace = await this.repository.getById(id)

    if (!workspace) {
      throw new NotFoundError('Workspace not found')
    }

    return workspace
  }

  async getBySlug(slug: string): Promise<Workspace> {
    const workspace = await this.repository.getBySlug(slug)

    if (!workspace) {
      throw new NotFoundError('Workspace not found')
    }

    return workspace
  }
}
