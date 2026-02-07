import { type Static, Type } from '@sinclair/typebox'
import type { Selectable } from 'kysely'
// In this way to help @clickmax/flows-elements to target web environments
import { assertSchema, DateSchema, MakeEnum, Nullable, Uuid } from '../base/schema.js'
import {
  FlowCategory,
  type FlowInstances,
  type Flows,
  FlowsMode,
  type FlowsStep,
  InstanceStatus,
  StepType,
} from './types.js'

declare global {
  export namespace KyselyTypes {
    export type FlowsStepMeta = Static<typeof StepMetaSchema>
    export type FlowsInstanceState = Static<typeof FlowsInstanceStateSchema>
    export type FlowsStepTarget = Static<typeof StepTargetSchema>
    export type FlowsModeMeta = Static<typeof FlowsModeMetaSchema>
  }
}

export const FlowCategorySchema = MakeEnum(FlowCategory)
export const FlowsModeSchema = MakeEnum(FlowsMode)
export const InstanceStatusSchema = MakeEnum(InstanceStatus)
export const StepTypeSchema = MakeEnum(StepType)

export const FlowsModeMetaSchema = Type.Object({
  // Caso o usuário não pode mudar o modo do flow
  locked: Type.Boolean(),

  // Caso o flow for fechado por perca de um canal, este
  // valor é o canal, exemplo: 5528999772770 (Whatsapp)
  lostChat: Type.Optional(Type.String()),

  // Array de ids de entidades comprometidas
  // que podem ser mapeadas e substituídas no frontend.
  invalidIds: Type.Optional(Type.Array(Type.String())),
})

export const FlowsInstanceStateSchema = Type.Intersect([
  Type.Partial(
    Type.Object({
      // Definido por steps manuais ou de cron automaticamente, para steps de trigger,
      // tem que ser definido posteriormente por uma step de collect
      leadId: Uuid,

      // Quando a instance é criada pelo evento crm.lead.create.v1
      projectId: Uuid,
      pageId: Uuid,

      // Quando a instance é criada pelo evento crm.tag.leads.remove.v1 ou crm.tag.leads.apply.v1
      tagId: Uuid,

      // Usado por testes internos
      debug: Type.Any(),

      // Ultima mensagem enviada para o usuário (Usado para o collect)
      reply: Type.String(),
    }),
  ),
  // Campos customizados que o usuário definiu no collect custom
  Type.Record(Type.String(), Type.Unknown()),
])

export const StepMetaSchema = Type.Object({
  position: Type.Optional(Type.Object({ x: Type.Number(), y: Type.Number() })),
  data: Type.Optional(Type.Any()),
  // Usado por inner steps de um sequence para evitar que o step seja exibido
  hide: Type.Optional(Type.Boolean()),
})

export const StepTargetSchema = Type.Union([Uuid, Type.Record(Type.String(), Uuid)])

assertSchema<typeof FlowInstancesSchema, Selectable<FlowInstances>>(true)
export const FlowInstancesSchema = Type.Object({
  id: Uuid,
  state: FlowsInstanceStateSchema,
  status: InstanceStatusSchema,
  flowId: Uuid,
  ownerId: Uuid,
  jobId: Nullable(Uuid),
  positionId: Uuid,
  error: Nullable(Type.String()),
  history: Type.Array(Uuid),
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof FlowsSchema, Selectable<Flows>>(true)
export const FlowsSchema = Type.Object({
  id: Uuid,
  name: Type.String({ maxLength: 255 }),
  mode: FlowsModeSchema,
  modeMeta: Nullable(FlowsModeMetaSchema),
  category: FlowCategorySchema,
  shareId: Nullable(Type.String({ maxLength: 8 })),
  shareSingle: Type.Boolean({ default: false }),
  shareCount: Type.Number({ default: 0 }),
  icon: Nullable(Type.String()),
  goal: Nullable(Type.String()),
  useCases: Nullable(Type.String()),
  projectId: Uuid,
  ownerId: Uuid,
  importedId: Nullable(Uuid),
  scheduledJobId: Nullable(Uuid),
  startStepId: Nullable(Uuid),
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof FlowsStepSchema, Selectable<FlowsStep>>(true)
export const FlowsStepSchema = Type.Object({
  id: Uuid,
  type: StepTypeSchema,
  dependencies: Type.Array(Type.String()),
  input: Type.Unknown(),
  meta: Nullable(StepMetaSchema),
  action: Nullable(Type.String({ maxLength: 36 })),
  triggerEvent: Nullable(Type.String({ maxLength: 36 })),
  triggerEventMatch: Nullable(Type.Any()),
  triggerExtraMatch: Nullable(Type.String()),
  target: Nullable(StepTargetSchema),
  flowId: Uuid,
})
