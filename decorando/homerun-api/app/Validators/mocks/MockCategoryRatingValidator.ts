import { schema, CustomMessages } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export class MockCategoryRatingValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    rating: schema.number(),
  })

  public messages: CustomMessages = {
    'rating.required': 'Uma avaliação é obrigatória.',
  }
}
