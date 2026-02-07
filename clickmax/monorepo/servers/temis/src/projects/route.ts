import { tp } from '@clickmax/api-utils'
import { ProjectsSchema } from '@clickmax/models/api'
import { PaginateOutputSchema } from '@clickmax/models/base'
import { Type } from '@sinclair/typebox'
import { FilterProjectsSchema, ListProjectsSchema, ProjectWithDependencesCount } from './models.js'

export const projectsRoutes = tp(async (scope) => {
  scope.get(
    '/projects/filters',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Projects'],
        operationId: 'getProjectFilters',
        response: { '2xx': FilterProjectsSchema },
      },
    },
    async function (req) {
      return this.services.projectsService.filterProjects(req.session.user.id)
    },
  )

  scope.get(
    '/projects',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Projects'],
        operationId: 'listProjects',
        querystring: ListProjectsSchema,
        response: { '2xx': PaginateOutputSchema(ProjectWithDependencesCount) },
      },
    },
    async function (req) {
      return await this.services.projectsService.listProjects(req.query, req.session.user.id)
    },
  )

  scope.get(
    '/projects/:slug',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Projects'],
        operationId: 'getProject',
        params: Type.Object({
          slug: Type.String(),
        }),
        response: { '2xx': ProjectWithDependencesCount },
      },
    },
    async function (req) {
      return this.services.projectsService.getProject(req.params.slug, req.session.user.id)
    },
  )

  scope.post(
    '/projects',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Projects'],
        operationId: 'createProject',
        body: Type.Object({
          projectName: Type.String(),
        }),
        response: {
          '2xx': ProjectsSchema,
        },
      },
    },
    async function (req) {
      return this.services.projectsService.createProject(req.body.projectName, req.session.user.id)
    },
  )

  scope.patch(
    '/projects/:slug/default',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Projects'],
        operationId: 'setDefaultProject',
        params: Type.Object({
          slug: Type.String(),
        }),
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async function (req) {
      return this.services.projectsService.setDefaultProject(req.params.slug, req.session.user.id)
    },
  )
})
