import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string([rules.trim()]),
    accessToken: schema.string.optional([rules.trim()]),
    teamAddress: schema.string([rules.trim()]),
    bannerImage: schema.file.optional(),
    mainPhotographer: schema.string([rules.trim()]),
    instagram: schema.string.optional([rules.trim()]),
    physicalProduct: schema.boolean(),
  })

  public messages: CustomMessages = {}
}

export class UpdateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string.optional([rules.trim()]),
    bannerImage: schema.file.optional(),
    accessToken: schema.string.optional([rules.trim()]),
    instagram: schema.string.optional([rules.trim()]),
    mainPhotographer: schema.string.optional([rules.trim()]),
    teamAddress: schema.string.optional([rules.trim()]),
    physicalProduct: schema.boolean.optional(),
  })

  public messages: CustomMessages = {}
}

export class StorePrice {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    normalPrice: schema.number(),
    thirtyDaysPrice: schema.number(),
    sixtyDaysPrice: schema.number.optional(),
    twoImagesPercentage: schema.number.optional(),
    threeImagesPercentage: schema.number.optional(),
    fourImagesPercentage: schema.number.optional(),
    fiveImagesPercentage: schema.number.optional(),
    sixImagesPercentage: schema.number.optional(),
  })

  public messages: CustomMessages = {}
}

export class UpdatePrice {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    normalPrice: schema.number.optional(),
    thirtyDaysPrice: schema.number.optional(),
    sixtyDaysPrice: schema.number.optional(),
    twoImagesPercentage: schema.number.optional(),
    threeImagesPercentage: schema.number.optional(),
    fourImagesPercentage: schema.number.optional(),
    fiveImagesPercentage: schema.number.optional(),
    sixImagesPercentage: schema.number.optional()
  })

  public messages: CustomMessages = {}
}

export class StoreLogo {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    logo: schema.file.optional(),
  })

  public messages: CustomMessages = {}
}
