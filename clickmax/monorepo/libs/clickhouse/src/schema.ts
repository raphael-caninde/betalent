import { DateSchema, Uuid } from '@clickmax/models/base'
import { type Static, Type } from '@sinclair/typebox'

//
// Tem que mapear o `libs/clickhouse/db/migration.sh`
// (camel case pois usamos o CustomCamelCasePlugin)
//

export type PageViewsSchema = Static<typeof PageViewsSchema>
export const PageViewsSchema = Type.Object({
  ownerId: Uuid,
  projectId: Uuid,
  domainId: Uuid,
  pageId: Uuid,
  visitorId: Type.String(),
  createdAt: DateSchema,
})

export type CloakerAccessSchema = Static<typeof CloakerAccessSchema>
export const CloakerAccessSchema = Type.Object({
  ownerId: Uuid,
  projectId: Uuid,
  domainId: Uuid,
  cloakerId: Uuid,
  visitorId: Type.String(),
  allowed: Type.Boolean(),
  createdAt: DateSchema,
})
