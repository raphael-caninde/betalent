import { tp } from '@clickmax/api-utils'
import { IdSchema } from '@clickmax/models/base'
import { Type } from '@sinclair/typebox'
import {
  GetProjectDetailsResponse,
  ListProjectsResponse,
  PaginationParams,
  UpdateProjectRequest,
} from './models.js'

export const ProjectsRoutes = tp(async (scope) => {
  scope.get(
    '/projects/list',
    {
      onRequest: scope.authorizeAdmin,
      schema: {
        tags: ['Projects'],
        operationId: 'listProjects',
        querystring: PaginationParams,
        response: { '2xx': ListProjectsResponse },
      },
    },
    async function (req) {
      const {
        page = 1,
        perPage = 10,
        order = 'desc',
        column = 'requestDate',
        approved = false,
        refused = false,
        pending = false,
        blocked = false,
        searchTerm,
      } = req.query
      return await this.adminServices.projects.listProjects(
        { page, perPage },
        order,
        column,
        {
          approved,
          refused,
          pending,
          blocked,
        },
        searchTerm,
      )
    },
  )

  scope.get(
    '/projects/:id',
    {
      onRequest: scope.authorizeAdmin,
      schema: {
        tags: ['Projects'],
        operationId: 'getProjectDetails',
        params: IdSchema,
        response: { '2xx': GetProjectDetailsResponse },
      },
    },
    async function (req) {
      const { id: projectId } = req.params
      return await this.adminServices.projects.getProjectDetails(projectId)
    },
  )

  scope.put(
    '/projects/:id',
    {
      onRequest: scope.authorizeAdmin,
      schema: {
        tags: ['Projects'],
        operationId: 'updateProjectStatus',
        params: IdSchema,
        body: UpdateProjectRequest,
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      const { id } = req.session.user

      return await this.adminServices.projects.updateProjectStatus(
        req.params.id,
        req.body,
        id,
        req.log,
      )
    },
  )

  scope.put(
    '/projects/:id/feature',
    {
      onRequest: scope.authorizeAdmin,
      schema: {
        tags: ['Projects'],
        operationId: 'updateFeaturedProjectStatus',
        params: IdSchema,
        querystring: Type.Object({ isFeatured: Type.Boolean() }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      const { id: projectId } = req.params
      const { isFeatured } = req.query
      return await this.adminServices.projects.updateFeaturedProjectStatus(projectId, isFeatured)
    },
  )
})
