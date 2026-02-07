import { schema, type CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Class from 'App/Models/Class'
export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    promotionalTitle: schema.string({}, [rules.required()]),
    promotionalSubtitle: schema.string({}, [rules.required()]),
    promotionalText: schema.string({}, [rules.required()]),
    promotionalImage: schema.file({}, [rules.required()]),
    promotionalButtonText: schema.string({}, [rules.required()]),
    promotionalRdStationTag: schema.string({}, [rules.required()]),
    classId: schema.number([rules.required(), rules.exists({ table: Class.table, column: 'id' })]),
  })

  public messages: CustomMessages = {
    'promotionalTitle.required': 'O título promocional é obrigatório.',
    'promotionalSubtitle.required': 'O subtítulo promocional é obrigatório.',
    'promotionalText.required': 'O texto promocional é obrigatório.',
    'promotionalImage.required': 'A imagem promocional é obrigatória.',
    'promotionalButtonText.required': 'O texto do botão promocional é obrigatório.',
    'promotionalRdStationTag.required': 'A tag do RD Station é obrigatória.',
    'classId.required': 'O ID da classe é obrigatório.',
    'classId.exists': 'A classe especificada não existe.',
  }
}

export class UpdateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    promotionalTitle: schema.string({}, [rules.required()]),
    promotionalSubtitle: schema.string({}, [rules.required()]),
    promotionalText: schema.string({}, [rules.required()]),
    promotionalImage: schema.file.optional(),
    promotionalButtonText: schema.string({}, [rules.required()]),
    promotionalRdStationTag: schema.string({}, [rules.required()]),
    classId: schema.number([rules.required(), rules.exists({ table: Class.table, column: 'id' })]),
  })

  public messages: CustomMessages = {
    'promotionalTitle.required': 'O título promocional é obrigatório.',
    'promotionalSubtitle.required': 'O subtítulo promocional é obrigatório.',
    'promotionalText.required': 'O texto promocional é obrigatório.',
    'promotionalButtonText.required': 'O texto do botão promocional é obrigatório.',
    'promotionalRdStationTag.required': 'A tag do RD Station é obrigatória.',
    'classId.required': 'O ID da classe é obrigatório.',
    'classId.exists': 'A classe especificada não existe.',
  }
}
