import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { schema } from '@ioc:Adonis/Core/Validator'
export class QuestionResponsesValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    questionId: schema.number(),
    clientResponse: schema.boolean(),
  })

  public messages = {
    'questionId.required': 'Uma questão é obrigatória.',
    'clientResponse.required': 'Uma resposta é obrigatória.',
  }
}

export class QuestionErrorsValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    questionId: schema.number(),
    message: schema.string(),
    errorType: schema.enum(['answer_error', 'title_error', 'description_error']),
    answerWrong: schema.boolean(),
    appVersion: schema.string(),
    osVersion: schema.string(),
  })

  public messages = {
    'questionId.required': 'Uma questão é obrigatória.',
    'message.required': 'A mensagem é obrigatória.',
    'appVersion.required': 'A versão do app é obrigatória.',
    'osVersion.required': 'A versão do SO é obrigatória.',
  }
}

export class QuestionCommentsValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    questionId: schema.number(),
    message: schema.string(),
  })

  public messages = {
    'questionId.required': 'Uma questão é obrigatória.',
    'message.required': 'A mensagem é obrigatória.',
  }
}

export class QuestionRemindersValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    questionId: schema.number(),
    message: schema.string(),
  })

  public messages = {
    'questionId.required': 'Uma questão é obrigatória.',
    'message.required': 'A mensagem é obrigatória.',
  }
}
