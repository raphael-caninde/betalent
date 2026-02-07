import { IsCpfCnpj, UniqueOrSame, validator } from '@ioc:Adonis/Core/Validator'
import Database from '@ioc:Adonis/Lucid/Database'
import { cpf, cnpj } from 'cpf-cnpj-validator'
validator.rule<UniqueOrSame>(
  'uniqueOrSame',
  async (value, params, options) => {
    const row = await Database.from(params.table).where('email', value).first()
    if (row && `${row.id}` !== options.root.params.id) {
      options.errorReporter.report(
        options.pointer,
        'uniqueOrSame',
        'uniqueOrSame validation failed',
        options.arrayExpressionPointer
      )
    }
  },
  ([options]) => {
    return {
      async: true,
      compiledOptions: options,
    }
  }
)

validator.rule('toUpperCase', (value, _, options) => {
  if (typeof value !== 'string') {
    return
  }

  options.mutate(value.toUpperCase())
})

validator.rule<IsCpfCnpj>(
  'isCpfCnpj',
  (value, params, options) => {
    if (typeof value !== 'string') {
      return
    }

    if (!params.cpf && !params.cnpj && !cpf.isValid(value) && !cnpj.isValid(value)) {
      options.errorReporter.report(
        options.pointer,
        'isCpfCnpj',
        'isCpfCnpj validation failed',
        options.arrayExpressionPointer
      )
    }

    if (params.cpf && !cpf.isValid(value)) {
      options.errorReporter.report(
        options.pointer,
        'isCpfCnpj',
        'isCpfCnpj validation failed',
        options.arrayExpressionPointer
      )
    }

    if (params.cnpj && !cnpj.isValid(value)) {
      options.errorReporter.report(
        options.pointer,
        'isCpfCnpj',
        'isCpfCnpj validation failed',
        options.arrayExpressionPointer
      )
    }
  },
  ([options]) => {
    return {
      async: true,
      compiledOptions: options,
    }
  }
)
