import { StringEnum } from '@clickmax/models/base'
import { type Static, Type } from '@sinclair/typebox'

export type ChangeTypeSchema = Static<typeof ChangeTypeSchema>
export const ChangeTypeSchema = StringEnum([
  'translatePage',
  'correctPage',
  'changeNichePage',
  'correct',
  'expand',
  'reduce',
  'persuasive',
  'improve',
  'translate',
])

export type TextGenerateInputSchema = Static<typeof TextGenerateInputSchema>
export const TextGenerateInputSchema = Type.Object({
  input: Type.String(),
  changeType: Type.Optional(ChangeTypeSchema),
  lang: Type.Optional(Type.String({ default: 'Inglês' })),
})
