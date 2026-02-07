import { schema, CustomMessages } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    submatterIds: schema.array().members(schema.number()),
    yearIds: schema.array.optional().members(schema.number()),
    positionIds: schema.array.optional().members(schema.number()),
    juryIds: schema.array.optional().members(schema.number()),
    institutionIds: schema.array.optional().members(schema.number()),
    articleIds: schema.array.optional().members(schema.number()),
    archive: schema.file({ extnames: ['pdf'] }),
    quantity: schema.number(),
    title: schema.string.optional(),
    customPrompt: schema.string.optional(),
  })

  public messages: CustomMessages = {
    'submatterIds.required': 'O campo submatterIds é obrigatório.',
    'submatterIds.array': 'O campo submatterIds deve ser uma lista.',
    'submatterIds.*.number': 'O campo submatterIds deve conter apenas números.',

    'yearIds.array': 'O campo yearIds deve ser uma lista.',
    'yearIds.*.number': 'O campo yearIds deve conter apenas números.',

    'positionIds.array': 'O campo positionIds deve ser uma lista.',
    'positionIds.*.number': 'O campo positionIds deve conter apenas números.',

    'juryIds.array': 'O campo juryIds deve ser uma lista.',
    'juryIds.*.number': 'O campo juryIds deve conter apenas números.',

    'institutionIds.array': 'O campo institutionIds deve ser uma lista.',
    'institutionIds.*.number': 'O campo institutionIds deve conter apenas números.',

    'articleIds.array': 'O campo articleIds deve ser uma lista.',
    'articleIds.*.number': 'O campo articleIds deve conter apenas números.',

    'archive.file': 'O campo archive deve ser um arquivo PDF.',
    'quantity.required': 'O campo quantity é obrigatório.',
    'quantity.number': 'O campo quantity deve ser um número.',

    'title.string': 'O campo title deve ser uma string.',
    'customPrompt.string': 'O campo customPrompt deve ser uma string.',
  }
}
