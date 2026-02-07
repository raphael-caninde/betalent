import {
  type Flows,
  FlowsMode,
  FlowsSchema,
  InstanceStatusSchema,
  StepSchema,
  Uuid,
} from '@clickmax/flows-elements'
import { EditFlowFieldSchema } from '@clickmax/flows-engine'
import {
  DateSchema,
  EmailSchema,
  Nullable,
  PaginateInputSchema,
  StringEnum,
} from '@clickmax/models/base'
import { FlowCategorySchema, FlowsModeSchema } from '@clickmax/models/flows'
import { type Static, Type } from '@sinclair/typebox'

export const TemplatelessFlowsMode = [
  FlowsMode.active,
  FlowsMode.draft,
  FlowsMode.scheduled,
  FlowsMode.closed,
  FlowsMode.archived,
] satisfies FlowsMode[]

export type ListFlowsSchema = Static<typeof ListFlowsSchema>
export const ListFlowsSchema = PaginateInputSchema({
  modes: Type.Array(FlowsModeSchema, { default: TemplatelessFlowsMode }),
  category: Type.Optional(FlowCategorySchema),
  projectId: Type.Optional(Uuid),
  name: Type.Optional(Type.String()),
  orderBy: StringEnum(
    [
      ...(Object.keys(FlowsSchema.properties) as (keyof Flows)[]),
      'contactsCount',
      'instancesCount',
    ],
    {
      default: 'createdAt',
    },
  ),
  orderByMode: StringEnum(['asc', 'desc'], { default: 'desc' }),
})

export type ListTemplateFlowsSchema = Static<typeof ListTemplateFlowsSchema>
export const ListTemplateFlowsSchema = Type.Omit(ListFlowsSchema, ['mode'])

export type ListFlowsResultSchema = Static<typeof ListFlowsResultSchema>
export const ListFlowsResultSchema = Type.Composite([
  FlowsSchema,
  Type.Object({
    startStep: Type.Union([Type.Ref(StepSchema), Type.Null()]),
    instancesCount: Type.Union([Type.Number(), Type.String(), Type.Null()]),
    contactsCount: Type.Union([Type.Number(), Type.String(), Type.Null()]),
  }),
])

export type CreateFlowSchema = Static<typeof CreateFlowSchema>
export const CreateFlowSchema = Type.Composite([
  Type.Partial(Type.Omit(EditFlowFieldSchema, ['projectId', 'name', 'startStepId'])),
  Type.Object({
    name: FlowsSchema.properties.name,
    projectId: FlowsSchema.properties.projectId,
  }),
])

export type FlowsWithStepsSchema = Static<typeof FlowsWithStepsSchema>
export const FlowsWithStepsSchema = Type.Composite(
  [FlowsSchema, Type.Object({ steps: Type.Array(Type.Ref(StepSchema)) })],
  { $id: 'FlowsWithStepsSchema' },
)

export type ImportSharedFlowSchema = Static<typeof ImportSharedFlowSchema>
export const ImportSharedFlowSchema = Type.Partial(
  Type.Object({
    flowId: FlowsSchema.properties.id,
    shareId: FlowsSchema.properties.shareId,
  }),
)

export type ImportSharedFlowsResponseSchema = Static<typeof ImportSharedFlowsResponseSchema>
export const ImportSharedFlowsResponseSchema = Type.Array(
  Type.Object({
    id: Uuid,
    name: Type.String(),
  }),
  { $id: 'ImportSharedFlowsResponseSchema' },
)

export type FlowsMetricsSchema = Static<typeof FlowsMetricsSchema>
export const FlowsMetricsSchema = Type.Object({
  flows: Type.Record(FlowsModeSchema, Type.Number()),
  executions: Type.Record(InstanceStatusSchema, Type.Number()),
  whatsapp: Type.Array(
    Type.Object({
      instanceId: Uuid,
      allocationId: Uuid,
      phoneNumber: Type.String(),
      instanceCreatedAt: DateSchema,
      allocationCreatedAt: DateSchema,
    }),
  ),
  domains: Type.Array(
    Type.Object({
      id: Uuid,
      name: Type.String(),
      status: Type.String(),
      origin: Type.String(),
      postmarkDomainId: Nullable(Type.Number()),
      emailSenderSignatures: Type.Array(
        Type.Object({
          id: Uuid,
          emailAddress: EmailSchema,
          domain: Type.String(),
          name: Type.String(),
          confirmed: Type.Boolean(),
        }),
      ),
    }),
  ),
})
