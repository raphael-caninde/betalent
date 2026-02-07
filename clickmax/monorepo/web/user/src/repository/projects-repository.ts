import type {
  CreateProjectResponse,
  FiltersProjectResponse,
  ProjectFunnelsResponse,
} from '@/services/projects/projects-contract'
import { platformHttpClient } from '@/shared/api/http-client'

export const projectsRepository = {
  getAll: async () => {
    const { data } = await platformHttpClient.get<FiltersProjectResponse>('/filters/projects')
    return data.projects
  },

  show: async (projectSlug: string) => {
    const response = await platformHttpClient.get(`/projects/${projectSlug}`)
    return response
  },

  create: async ({
    name,
    firstAccess = false,
  }: {
    name: string
    firstAccess?: boolean
  }): Promise<CreateProjectResponse> => {
    const response = await platformHttpClient.post<CreateProjectResponse>('/projects', {
      name,
      firstAccess,
    })

    return response.data
  },

  edit: async ({
    name,
    projectSlug,
  }: {
    name: string
    projectSlug: string
  }): Promise<CreateProjectResponse> => {
    const response = await platformHttpClient.put<CreateProjectResponse>(
      `/projects/${projectSlug}`,
      {
        name,
      },
    )

    return response.data
  },

  changeDefaultProject: async (projectSlug: string) => {
    try {
      const response = await platformHttpClient.patch<{
        error?: boolean
        ok?: boolean
      }>(`/projects/${projectSlug}/set-default`)

      return response.data
    } catch (_error) {
      throw {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  getProjectFunnels: async (projectSlug: string) => {
    try {
      const response = await platformHttpClient.get<ProjectFunnelsResponse>(
        `/projects/${projectSlug}/funnels`,
      )
      return response.data
    } catch (_error) {
      throw {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  delete: async (projectSlug: string) => {
    try {
      const response = await platformHttpClient.delete(`/projects/${projectSlug}`)
      return response.data
    } catch (_error) {
      throw {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
  signedIconUrl: async (projectSlug: string, mimetype: string) => {
    try {
      const response = await platformHttpClient.put(`/projects/${projectSlug}/icon-image`, {
        mimetype,
      })
      return response.data
    } catch (_error) {
      throw {
        error: true,
        code: 'INTERNAL_ERROR',
        field: '',
      }
    }
  },
}
