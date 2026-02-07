import { schema, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export default class CategoryStoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string({}, [rules.required()]),
    image: schema.file.optional({
      size: '2mb',
      extnames: ['jpg', 'png', 'jpeg'],
    }),
  })

  public messages = {
    'name.required': 'O nome é obrigatório.',
    'image.file': 'A imagem deve ser um arquivo válido.',
    'image.size': 'A imagem deve ter no máximo 2MB.',
    'image.extnames': 'A imagem deve ser um arquivo do tipo jpg, png ou jpeg.',
  }
}
