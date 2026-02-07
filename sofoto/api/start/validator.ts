import {
  ExistsInRefs,
  ExistsOrIgnore,
  UniqueImage,
  UniqueOrSame,
  rules,
  schema,
  validator,
} from '@ioc:Adonis/Core/Validator'
import Database from '@ioc:Adonis/Lucid/Database'

validator.rule<UniqueOrSame>(
  'uniqueOrSame',
  async (value, params, options) => {
    const row = await Database.from(params.table).where('email', value).first()

    if (row && `${row.id}` !== options.root.params.id.toString()) {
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

validator.rule('toLowerCase', (value, _, options) => {
  if (typeof value !== 'string') {
    return
  }

  options.mutate(value.toLowerCase())
})

validator.rule('search', (value, _, options) => {
  if (typeof value !== 'string') {
    return
  }

  options.mutate(`%${value.replace(/ /g, '%')}%`)
})

validator.rule<ExistsOrIgnore>(
  'existsOrIgnore',
  async (value, { ignore, ...params }, options) => {
    if (typeof value !== 'string' || value === ignore) {
      return
    }

    try {
      await validator.validate({
        schema: schema.create({
          [options.field]: schema.string([rules.exists(params)]),
        }),
        data: {
          [options.field]: value,
        },
      })
    } catch (error) {
      options.errorReporter.report(
        options.pointer,
        'exists',
        'exists validation failure',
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

validator.rule<UniqueImage>(
  'uniqueImage',
  async (value, { customFieldPath, customFieldPrefix, ...params }, options) => {
    if (typeof value !== 'string') {
      return
    }

    const customField = [...Array(customFieldPath.length).keys()].reduce((acc, key) => {
      return acc[customFieldPath[key]]
    }, options.root)

    const path = `${customFieldPrefix}_${customField}/${value}`

    try {
      await validator.validate({
        schema: schema.create({
          [options.field]: schema.string([rules.unique(params)]),
        }),
        data: {
          [options.field]: path,
        },
      })

      options.mutate(path)
    } catch (error) {
      options.errorReporter.report(
        options.pointer,
        'unique',
        'unique validation failure',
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

validator.rule<ExistsInRefs>(
  'existsInRefs',
  async (value, { ref, ...params }, options) => {
    if (typeof value !== 'string') {
      return
    }

    try {
      await validator.validate({
        schema: schema.create({
          [options.field]: schema.number([rules.exists(params)]),
        }),
        data: {
          [options.field]: options.refs[ref].value,
        },
      })

      options.mutate(options.refs[ref].value)
    } catch (error) {
      options.errorReporter.report(
        options.pointer,
        'exists',
        'exists validation failure',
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
