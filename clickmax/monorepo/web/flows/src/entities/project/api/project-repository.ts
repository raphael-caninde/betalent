import type {
  CreateProjectResult,
  GetProjectsResult,
  VerifyProjectNameResult,
} from '@/entities/project/model/project-helpers'
import { platformHttpClient } from '@/shared/api/http-client'

export const projectRepository = {
  listAll() {
    return platformHttpClient<GetProjectsResult>({
      url: '/projects',
      method: 'GET',
      params: { page: 1, perPage: 9999 },
    }).then((r) => r.data)
  },
  verify(name: string) {
    return platformHttpClient<VerifyProjectNameResult>({
      url: '/projects/verify',
      method: 'POST',
      data: { name },
    }).then((r) => r.data)
  },
  create(name: string) {
    return platformHttpClient<CreateProjectResult>({
      url: '/projects',
      method: 'POST',
      data: { name },
    }).then((r) => r.data)
  },
}
