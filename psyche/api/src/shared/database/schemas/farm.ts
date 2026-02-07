import { type Static, Type } from '@sinclair/typebox'
import type { Coordinates, Farms, FieldPlots } from '../types.js'
import type { Crops } from '../types.js'
import { DateSchema, Nullable, PhoneSchema, Uuid, assertSchema } from '../utils.js'

assertSchema<FarmsSchema, Farms>()
export type FarmsSchema = Static<typeof FarmsSchema>
export const FarmsSchema = Type.Object({
  id: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),

  name: Type.String({ maxLength: 128 }),
  phone: Nullable(PhoneSchema),
  zipCode: Type.String({ maxLength: 9 }),
  address: Type.String({ maxLength: 256 }),
  neighborhood: Type.String({ maxLength: 64 }),
  number: Nullable(Type.String()),
  complement: Nullable(Type.String({ maxLength: 256 })),
  city: Type.String({ maxLength: 64 }),
  uf: Type.String({ maxLength: 2 }),
  organizationId: Uuid,
})

assertSchema<FieldPlotSchema, FieldPlots>()
export type FieldPlotSchema = Static<typeof FieldPlotSchema>
export const FieldPlotSchema = Type.Object({
  id: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),

  cropId: Uuid,
  name: Type.String({ maxLength: 128 }),
  variety: Type.String({ maxLength: 256 }),
  notes: Nullable(Type.String({ maxLength: 1024 })),
  polygonId: Uuid,
})

assertSchema<CoordinatesSchema, Coordinates>()
export type CoordinatesSchema = Static<typeof CoordinatesSchema>
export const CoordinatesSchema = Type.Object({
  id: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),

  x: Type.Number(),
  y: Type.Number(),
  order: Type.Integer(),
  polygonId: Uuid,
})

assertSchema<CropSchema, Crops>()
export type CropSchema = Static<typeof CropSchema>
export const CropSchema = Type.Object({
  id: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
  key: Type.String({ maxLength: 128 }),
})
