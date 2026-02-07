import { Uuid } from '@clickmax/models/base'
import { type Static, Type } from '@sinclair/typebox'

export const GetFunnelsParams = Type.Object({ projectId: Uuid })
export type GetPagesParams = Static<typeof GetPagesParams>
export const GetPagesParams = Type.Object({ funnelId: Uuid, type: Type.Optional(Type.String()) })

export type GetProjectsResponse = Static<typeof GetProjectsResponse>
export const GetProjectsResponse = Type.Array(
  Type.Object({
    id: Uuid,
    name: Type.String(),
  }),
)

export type GetFunnelsResponse = Static<typeof GetFunnelsResponse>
export const GetFunnelsResponse = Type.Array(
  Type.Object({
    id: Uuid,
    name: Type.String(),
  }),
)

export type GetPagesResponse = Static<typeof GetPagesResponse>
export const GetPagesResponse = Type.Array(
  Type.Object({
    id: Uuid,
    name: Type.String(),
    type: Type.String(),
  }),
)
