import { type Static, Type } from '@sinclair/typebox'

export type GetRankingResponse = Static<typeof GetRankingResponse>
export const GetRankingResponse = Type.Object({
  ranking: Type.Array(
    Type.Object({
      email: Type.String(),
      firstName: Type.String(),
      lastName: Type.String(),
      salesInCents: Type.Number({ minimum: 0 }),
      totalSales: Type.Number({ minimum: 0 }),
    }),
  ),
})

export type GetDetailsResponse = Static<typeof GetDetailsResponse>
export const GetDetailsResponse = Type.Object({
  funnelUrl: Type.Union([Type.String(), Type.Null()]),
  salesInCents: Type.Number({ minimum: 0 }),
  totalSales: Type.Number({ minimum: 0 }),
  hasSeller: Type.Boolean(),
  magicLoginUrl: Type.Union([Type.String(), Type.Null()]),
})
