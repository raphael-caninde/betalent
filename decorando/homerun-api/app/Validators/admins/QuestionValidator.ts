import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { schema } from '@ioc:Adonis/Core/Validator'

export class QuestionStoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    submatterIds: schema.array().members(schema.number()),
    yearIds: schema.array.optional().members(schema.number()),
    positionIds: schema.array.optional().members(schema.number()),
    juryIds: schema.array.optional().members(schema.number()),
    institutionIds: schema.array.optional().members(schema.number()),
    articleIds: schema.array.optional().members(schema.number()),
    title: schema.string(),
    description: schema.string(),
    explanation: schema.string(),
    isTrue: schema.boolean(),
  })

  public messages = {
    'title.required': 'O título é obrigatório.',
    'description.required': 'A descrição é obrigatória.',
    'explanation.required': 'o gabarito é obrigatória.',
    'isTrue.required': 'A resposta é obrigatória.',
  }
}

export class QuestionUpdateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    submatterIds: schema.array().members(schema.number()),
    yearIds: schema.array().members(schema.number()),
    positionIds: schema.array().members(schema.number()),
    juryIds: schema.array().members(schema.number()),
    institutionIds: schema.array().members(schema.number()),
    articleIds: schema.array().members(schema.number()),
    title: schema.string(),
    description: schema.string(),
    explanation: schema.string(),
    isTrue: schema.boolean(),
  })

  public messages = {
    'title.required': 'O título é obrigatório.',
    'description.required': 'A descrição é obrigatória.',
    'explanation.required': 'o gabarito é obrigatória.',
    'isTrue.required': 'A resposta é obrigatória.',
  }
}

export class QuestionReorderValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    submatterId: schema.number(),
    newPosition: schema.number(),
    questionId: schema.number(),
  })

  public messages = {
    'submatterId.required': 'Um subassunto é necessário.',
    'newPosition.required': 'A nova posição é obrigatória.',
    'questionId.required': 'Uma questão é necessária.',
  }
}
