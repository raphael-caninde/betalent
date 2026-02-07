import { tp } from '@clickmax/api-utils'
import { FlowsSchema, StepUserSpecificKeysSchema } from '@clickmax/flows-elements'
import { EditFlowFieldSchema, ImportFlowsSchema } from '@clickmax/flows-engine'
import { Nullable, PaginateOutputSchema, Uuid } from '@clickmax/models/base'
import { Type } from '@sinclair/typebox'
import {
  CreateFlowSchema,
  FlowsMetricsSchema,
  FlowsWithStepsSchema,
  ImportSharedFlowSchema,
  ImportSharedFlowsResponseSchema,
  ListFlowsResultSchema,
  ListFlowsSchema,
  ListTemplateFlowsSchema,
} from './models.js'

export const FlowsRoutes = tp(async (scope) => {
  scope.addSchema(FlowsWithStepsSchema)
  scope.addSchema(ImportSharedFlowsResponseSchema)

  scope.get(
    '/flows/:flowId',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'getFlowById',
        tags: ['Flows'],
        params: Type.Object({ flowId: Uuid }),
        response: { '2xx': Type.Ref(FlowsWithStepsSchema) },
      },
    },
    async function (req) {
      return await this.apiServices.flows.getFlowById(req.params.flowId, req.session.user.id, null)
    },
  )

  scope.get(
    '/flows',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Flows'],
        operationId: 'listFlows',
        querystring: ListFlowsSchema,
        response: { '2xx': PaginateOutputSchema(ListFlowsResultSchema) },
      },
    },
    async function (req) {
      return await this.apiServices.flows.listFlows(req.query, req.session.user.id, false)
    },
  )
  scope.get(
    '/flows-from-template-account',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Flows'],
        operationId: 'listFlowsFromMainTemplateAccount',
        querystring: ListTemplateFlowsSchema,
        response: { '2xx': PaginateOutputSchema(ListFlowsResultSchema) },
      },
    },
    async function (req) {
      return await this.apiServices.flows.listFlows(
        {
          ...req.query,
          modes: [],
        },
        req.session.user.id,
        true,
      )
    },
  )

  scope.post(
    '/flows/:flowId/clone',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'cloneFlow',
        tags: ['Flows'],
        params: Type.Object({ flowId: Uuid }),
        response: { '2xx': Type.Ref(FlowsWithStepsSchema) },
      },
    },
    async function (req) {
      return await this.apiServices.flows.cloneFlow(req.params.flowId, req.session.user.id)
    },
  )

  scope.post(
    '/flows/:flowId/sharing/enable',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'enableFlowSharing',
        tags: ['Flows'],
        params: Type.Object({ flowId: Uuid }),
        body: Type.Pick(FlowsSchema, ['shareSingle']),
        response: { '2xx': Type.String() },
      },
    },
    async function (req) {
      return await this.apiServices.flows.enableFlowSharing(
        req.params.flowId,
        req.body.shareSingle,
        req.session.user.id,
      )
    },
  )

  scope.post(
    '/flows/:flowId/sharing/disable',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'disableFlowSharing',
        tags: ['Flows'],
        params: Type.Object({ flowId: Uuid }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      return await this.apiServices.flows.disableFlowSharing(req.params.flowId, req.session.user.id)
    },
  )

  scope.get(
    '/flows/sharing',
    {
      schema: {
        operationId: 'getSharedFlow',
        description: 'Gets a public shared flow',
        tags: ['Flows'],
        querystring: ImportSharedFlowSchema,
        response: {
          '2xx': Type.Composite([
            FlowsWithStepsSchema,
            Type.Object({
              owner: Type.Object({
                firstName: Type.String(),
                lastName: Type.String(),
                imageUrl: Nullable(Type.String()),
              }),
              project: Type.Object({
                name: Type.String(),
                imageIconUrl: Nullable(Type.String()),
                imageCoverUrl: Nullable(Type.String()),
              }),
            }),
          ]),
        },
      },
    },
    async function (req) {
      const sharedFlow = await this.apiServices.flows.getSharedFlow(req.query)
      const details = await this.apiServices.flows.getSharedFlowDetails(
        sharedFlow.projectId,
        sharedFlow.ownerId,
      )

      return {
        ...sharedFlow,
        ...details,
      }
    },
  )

  scope.post(
    '/flows/sharing/import',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'importSharedFlow',
        tags: ['Flows'],
        querystring: ImportSharedFlowSchema,
        body: ImportFlowsSchema,
        response: { '2xx': Type.Ref(FlowsWithStepsSchema) },
      },
    },
    async function (req) {
      return await this.apiServices.flows.importSharedFlow(
        req.query,
        req.body,
        req.session.user.id,
        req.log,
      )
    },
  )

  // recupera informações de um flow compartilhado
  scope.get(
    '/flows/sharing/info',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'loadSharedFlowInformation',
        tags: ['Flows'],
        querystring: ImportSharedFlowSchema,
        response: {
          '2xx': Type.Ref(ImportSharedFlowsResponseSchema),
        },
      },
    },
    async function (req) {
      return await this.apiServices.flows.loadSharedFlowInformation(req.query, req.log)
    },
  )

  scope.post(
    '/flows',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Flows'],
        operationId: 'createFlow',
        body: CreateFlowSchema,
        response: { '2xx': Type.Ref(FlowsWithStepsSchema) },
      },
    },
    async function (req) {
      return this.apiServices.flows.createFlow(req.body, req.session.user.id)
    },
  )

  scope.delete(
    '/flows/:flowId',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'deleteFlow',
        tags: ['Flows'],
        params: Type.Object({ flowId: Uuid }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      return await this.apiServices.flows.deleteFlow(
        req.params.flowId,
        req.session.user.id,
        this.engine,
      )
    },
  )

  scope.post(
    '/flows/:flowId/fields',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'editFlowFields',
        tags: ['Flows'],
        params: Type.Object({ flowId: Uuid }),
        body: EditFlowFieldSchema,
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      return await this.apiServices.flows.editFlowFields(
        req.body,
        req.params.flowId,
        req.session.user.id,
      )
    },
  )

  scope.post(
    '/flows/:flowId/template',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'makeFlowTemplate',
        tags: ['Flows'],
        params: Type.Object({ flowId: Uuid }),
        response: { '2xx': Type.String() },
      },
    },
    async function (req) {
      return await this.apiServices.flows.makeFlowTemplate(req.params.flowId, req.session.user.id)
    },
  )

  scope.get(
    '/flows/:flowId/requirements',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'getCollectedFlowIds',
        tags: ['Flows'],
        querystring: ImportSharedFlowSchema,
        response: { '2xx': Type.Array(StepUserSpecificKeysSchema) },
      },
    },
    async function (req) {
      return await this.apiServices.flows.getCollectedFlowIds(req.query)
    },
  )

  // descobre qual step está com problema
  scope.get(
    '/flows/debug/:flowId',
    {
      onRequest: scope.authorize,
      schema: {
        hide: true,
        querystring: Type.Object({ skip: Type.Number({ default: 0 }) }),
        params: Type.Object({ flowId: Uuid }),
        response: {
          '2xx': Type.Object({
            stepIds: Type.Array(Uuid),
            flow: Type.Ref(FlowsWithStepsSchema),
          }),
        },
      },
    },
    async function (req) {
      const flow = await this.apiServices.flows.getFlowById(
        req.params.flowId,
        req.session.user.id,
        null,
      )

      const stepIds = flow.steps.map((s) => s.id)
      flow.steps = flow.steps.slice(req.query.skip)

      return { stepIds, flow }
    },
  )

  // Valida uma rota
  scope.get(
    '/flows/debug/:flowId/:stepId',
    {
      onRequest: scope.authorize,
      schema: {
        hide: true,
        params: Type.Object({ flowId: Uuid, stepId: Uuid }),
      },
    },
    async function (req) {
      return this.flowsDb
        .selectFrom('FlowsStep')
        .selectAll('FlowsStep')
        .where('flowId', '=', req.params.flowId)
        .where('id', '=', req.params.stepId)
        .executeTakeFirstOrThrow()
    },
  )

  scope.get(
    '/flows/metrics',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'getFlowsMetrics',
        tags: ['Flows'],
        response: {
          '2xx': FlowsMetricsSchema,
        },
      },
    },
    async function (req) {
      return await this.apiServices.flows.getFlowsDashboardMetrics(req.session.user.id)
    },
  )
})
