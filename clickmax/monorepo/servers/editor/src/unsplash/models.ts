import { PaginateInputSchema } from '@clickmax/models/base'
import { type Static, Type } from '@sinclair/typebox'

export type GetPhotosQuerySchema = Static<typeof GetPhotosQuerySchema>
export const GetPhotosQuerySchema = PaginateInputSchema({ query: Type.String() })

export type GetPhotosResultSchema = Static<typeof GetPhotosResultSchema>
export const GetPhotosResultSchema = Type.Object({
  total: Type.Number(),
  pages: Type.Number(),
  images: Type.Array(
    Type.Object({
      id: Type.String(),
      thumb: Type.String(),
      full: Type.String(),
    }),
  ),
})
