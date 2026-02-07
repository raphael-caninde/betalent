import { type Static, Type } from '@sinclair/typebox'

export type AutoSaveUpdateSchema = Static<typeof AutoSaveUpdateSchema>
export const AutoSaveUpdateSchema = Type.Object({
  model: Type.Unknown(),
  css: Type.String(),
  html: Type.String(),
  isAutoSave: Type.Boolean({ default: true }),
})

export type ModelCssHtmlSchema = Static<typeof ModelCssHtmlSchema>
export const ModelCssHtmlSchema = Type.Object({
  model: Type.Unknown(),
  css: Type.String(),
  html: Type.String(),
})
