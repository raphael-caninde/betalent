import { event } from '@clickmax/base-events'
import { Uuid } from '@clickmax/models/base'
import { Type } from '@sinclair/typebox'

export const ProductUpdatedV1 = event('product.updated.v1', {
  id: Uuid,
  name: Type.String(),
})

export const ProductDeletedV1 = event('product.deleted.v1', {
  id: Uuid,
})
