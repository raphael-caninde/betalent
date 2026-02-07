import {
  CoordinatesSchema,
  CropSchema,
  FarmsSchema,
  FieldPlotSchema,
} from '@shared/database/schemas/farm.js'
import { Type } from '@sinclair/typebox'

export const CreateFarmSchema = Type.Object({
  name: FarmsSchema.properties.name,
  phone: FarmsSchema.properties.phone,
  zipCode: FarmsSchema.properties.zipCode,
  address: FarmsSchema.properties.address,
  neighborhood: FarmsSchema.properties.neighborhood,
  number: FarmsSchema.properties.number,
  complement: FarmsSchema.properties.complement,
  city: FarmsSchema.properties.city,
  uf: FarmsSchema.properties.uf,
})

export const UpdateFarmSchema = Type.Object({
  name: Type.Optional(FarmsSchema.properties.name),
  phone: Type.Optional(FarmsSchema.properties.phone),
  zipCode: Type.Optional(FarmsSchema.properties.zipCode),
  address: Type.Optional(FarmsSchema.properties.address),
  neighborhood: Type.Optional(FarmsSchema.properties.neighborhood),
  number: Type.Optional(FarmsSchema.properties.number),
  complement: Type.Optional(FarmsSchema.properties.complement),
  city: Type.Optional(FarmsSchema.properties.city),
  uf: Type.Optional(FarmsSchema.properties.uf),
})

export const FarmResponseSchema = Type.Object({
  id: FarmsSchema.properties.id,
  name: FarmsSchema.properties.name,
  phone: FarmsSchema.properties.phone,
  zipCode: FarmsSchema.properties.zipCode,
  address: FarmsSchema.properties.address,
  neighborhood: FarmsSchema.properties.neighborhood,
  number: FarmsSchema.properties.number,
  complement: FarmsSchema.properties.complement,
  city: FarmsSchema.properties.city,
  uf: FarmsSchema.properties.uf,
  organizationId: FarmsSchema.properties.organizationId,
  createdAt: FarmsSchema.properties.createdAt,
  updatedAt: FarmsSchema.properties.updatedAt,
  deletedAt: FarmsSchema.properties.deletedAt,
})

export const CreateFieldPlotSchema = Type.Object({
  name: FieldPlotSchema.properties.name,
  cropId: FieldPlotSchema.properties.cropId,
  variety: FieldPlotSchema.properties.variety,
  notes: Type.Optional(FieldPlotSchema.properties.notes),
  polygon: Type.Array(
    Type.Object({
      x: CoordinatesSchema.properties.x,
      y: CoordinatesSchema.properties.y,
    }),
  ),
})

export const CreateFieldPlotResponseSchema = Type.Object({
  id: FieldPlotSchema.properties.id,
  name: FieldPlotSchema.properties.name,
  cropId: FieldPlotSchema.properties.cropId,
  variety: FieldPlotSchema.properties.variety,
  notes: FieldPlotSchema.properties.notes,
  polygon: Type.Array(
    Type.Object({
      x: CoordinatesSchema.properties.x,
      y: CoordinatesSchema.properties.y,
    }),
  ),
})

export const FieldPlotResponseSchema = Type.Object({
  id: FieldPlotSchema.properties.id,
  name: FieldPlotSchema.properties.name,
  variety: FieldPlotSchema.properties.variety,
  notes: FieldPlotSchema.properties.notes,
  address: FarmsSchema.properties.address,
})

export const FieldPlotByIdResponseSchema = Type.Object({
  id: FieldPlotSchema.properties.id,
  name: FieldPlotSchema.properties.name,
  variety: FieldPlotSchema.properties.variety,
  notes: FieldPlotSchema.properties.notes,
  address: FarmsSchema.properties.address,
  crops: CropSchema.properties.key,
  polygon: Type.Object({
    id: FieldPlotSchema.properties.id,
    coordinates: Type.Array(
      Type.Object({
        x: CoordinatesSchema.properties.x,
        y: CoordinatesSchema.properties.y,
      }),
    ),
  }),
  createdAt: FieldPlotSchema.properties.createdAt,
  updatedAt: FieldPlotSchema.properties.updatedAt,
  deletedAt: FieldPlotSchema.properties.deletedAt,
})

export const UpdateFieldPlotSchema = Type.Object({
  name: Type.Optional(FieldPlotSchema.properties.name),
  variety: Type.Optional(FieldPlotSchema.properties.variety),
  notes: Type.Optional(FieldPlotSchema.properties.notes),
  cropId: Type.Optional(FieldPlotSchema.properties.cropId),
  polygon: Type.Optional(
    Type.Array(
      Type.Object({
        x: CoordinatesSchema.properties.x,
        y: CoordinatesSchema.properties.y,
      }),
    ),
  ),
})

export const CropResponseSchema = Type.Object({
  id: CropSchema.properties.id,
  key: CropSchema.properties.key,
  name: Type.String(),
})
