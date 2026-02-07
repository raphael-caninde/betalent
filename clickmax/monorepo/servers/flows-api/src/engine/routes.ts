import { tp } from '@clickmax/api-utils'
import { FlowsInstanceStateSchema, FlowsSchema, type StepSchema } from '@clickmax/flows-elements'
import { EditFlowSchema, RESUME_URL_PATH, serializeSteps } from '@clickmax/flows-engine'
import { NanoIdSchema, Uuid } from '@clickmax/models/base'
import { httpErrors } from '@fastify/sensible'
import { Type } from '@sinclair/typebox'
import { jsonObjectFrom } from 'kysely/helpers/postgres'
import { FlowsWithStepsSchema } from '../flows/models.js'

export const EngineRoutes = tp(async (scope) => {
  scope.post(
    '/engine/flows/:flowId/activate',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'activateFlow',
        tags: ['Engine'],
        params: Type.Object({ flowId: Uuid }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      const flow = await this.flowsDb
        .selectFrom('Flows')
        .where('id', '=', req.params.flowId)
        .select(['Flows.name', 'Flows.id', 'Flows.modeMeta', 'Flows.mode', 'Flows.ownerId'])
        .select((eb) =>
          jsonObjectFrom(
            eb
              .selectFrom('FlowsStep')
              .whereRef('Flows.startStepId', '=', 'FlowsStep.id')
              .selectAll('FlowsStep')
              .limit(1),
          )
            .$castTo<StepSchema>()
            .as('startStep'),
        )
        .executeTakeFirstOrThrow()

      if (flow.startStep === null) {
        throw httpErrors.expectationFailed('Flow has no steps')
      }

      await this.engine.activateFlow(flow)
    },
  )

  scope.post(
    '/engine/flows/:flowId/edit',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Flows'],
        operationId: 'editFlow',
        body: EditFlowSchema,
        params: Type.Object({ flowId: Uuid }),
        response: { '2xx': Type.Ref(FlowsWithStepsSchema) },
      },
    },
    async function (req) {
      const originalFlow = await this.flowsDb
        .selectFrom('Flows')
        .where('id', '=', req.params.flowId)
        .select(['mode', 'scheduledJobId', 'startStepId'])
        .executeTakeFirstOrThrow()

      const { steps, flow } = await this.engine.editFlow(
        originalFlow,
        req.body,
        req.params.flowId,
        req.session.user.id,
      )

      return {
        ...flow,
        steps: serializeSteps(steps),
      }
    },
  )

  scope.post(
    '/engine/flows/:flowId/close',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'closeFlow',
        tags: ['Engine'],
        params: Type.Object({ flowId: Uuid }),
        response: { '2xx': FlowsSchema },
      },
    },
    async function (req) {
      const flow = await this.flowsDb
        .selectFrom('Flows')
        .where('id', '=', req.params.flowId)
        .select(['Flows.id', 'Flows.mode', 'Flows.modeMeta'])
        .executeTakeFirstOrThrow()

      return this.engine.closeFlow(flow)
    },
  )

  scope.post(
    '/engine/flows/:flowId/archive',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'archiveFlow',
        tags: ['Engine'],
        params: Type.Object({ flowId: Uuid }),
        response: { '2xx': FlowsSchema },
      },
    },
    async function (req) {
      const flow = await this.flowsDb
        .selectFrom('Flows')
        .where('id', '=', req.params.flowId)
        .select(['Flows.id', 'Flows.mode', 'Flows.modeMeta'])
        .executeTakeFirstOrThrow()

      return this.engine.archiveFlow(flow)
    },
  )

  scope.post(
    `/${RESUME_URL_PATH}/:instanceId`,
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'resumeInstanceExecution',
        tags: ['Engine'],
        params: Type.Object({ instanceId: Uuid }),
        querystring: Type.Object({
          nextTargetKey: Type.Optional(Type.Union([Uuid, NanoIdSchema])),
        }),
        body: Type.Optional(FlowsInstanceStateSchema),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      return this.engine.resumeInstanceExecution(
        req.params.instanceId,
        req.query.nextTargetKey,
        req.body,
      )
    },
  )
})
