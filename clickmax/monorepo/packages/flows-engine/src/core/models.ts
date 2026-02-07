import { FlowsSchema, StepSchema } from '@clickmax/flows-elements'
import { type Static, Type } from '@sinclair/typebox'

export type EditFlowFieldSchema = Static<typeof EditFlowFieldSchema>
export const EditFlowFieldSchema = Type.Pick(FlowsSchema, [
  'name',
  'category',
  'icon',
  'goal',
  'useCases',
  'startStepId',
  'projectId',
])

export type EditFlowSchema = Static<typeof EditFlowSchema>
export const EditFlowSchema = Type.Composite([
  Type.Partial(EditFlowFieldSchema),
  Type.Object({ steps: Type.Array(Type.Ref(StepSchema)) }),
])

export type ImportFlowsSchema = Static<typeof ImportFlowsSchema>
export const ImportFlowsSchema = Type.Composite([
  Type.Partial(Type.Omit(EditFlowFieldSchema, ['projectId', 'name'])),
  Type.Object({
    name: FlowsSchema.properties.name,
    projectId: FlowsSchema.properties.projectId,
    stepOverrides: Type.Array(Type.Record(Type.String(), Type.Any())),
  }),
])
