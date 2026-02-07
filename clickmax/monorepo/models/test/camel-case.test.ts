import assert from 'node:assert'
import { describe, test } from 'node:test'
import { CustomCamelCasePlugin } from '../src/base/camel-case.js'

describe('fixInnerSnakeCase()', () => {
  const plugin = new CustomCamelCasePlugin()

  const structuredClone = <T>(data: T): T => JSON.parse(JSON.stringify(data))

  const kebab = {
    kebab_case: 'bar',
    camelCase: 'biz',
  }

  const simple = { ...kebab, deep: kebab }
  const arraySimple = [simple, simple, simple]

  const simpleArray = { ...kebab, deep: [kebab, kebab, kebab] }
  const arrayArray = [simpleArray, simpleArray, simpleArray]

  test('simple', () => {
    const data = structuredClone(simple)

    plugin.fixInnerSnakeCase(data, 'deep')

    assert.deepStrictEqual(data, {
      kebab_case: 'bar',
      camelCase: 'biz',
      deep: {
        kebabCase: 'bar',
        camelCase: 'biz',
      },
    })
  })

  test('arraySimple', () => {
    const data = structuredClone(arraySimple)

    plugin.fixInnerSnakeCase(data, 'deep')

    assert.deepStrictEqual(data, [
      {
        kebab_case: 'bar',
        camelCase: 'biz',
        deep: {
          kebabCase: 'bar',
          camelCase: 'biz',
        },
      },
      {
        kebab_case: 'bar',
        camelCase: 'biz',
        deep: {
          kebabCase: 'bar',
          camelCase: 'biz',
        },
      },
      {
        kebab_case: 'bar',
        camelCase: 'biz',
        deep: {
          kebabCase: 'bar',
          camelCase: 'biz',
        },
      },
    ])
  })

  test('simpleArray', () => {
    const data = structuredClone(simpleArray)

    plugin.fixInnerSnakeCase(data, 'deep')

    assert.deepStrictEqual(data, {
      kebab_case: 'bar',
      camelCase: 'biz',
      deep: [
        {
          kebabCase: 'bar',
          camelCase: 'biz',
        },
        {
          kebabCase: 'bar',
          camelCase: 'biz',
        },
        {
          kebabCase: 'bar',
          camelCase: 'biz',
        },
      ],
    })
  })

  test('arrayArray', () => {
    const data = structuredClone(arrayArray)

    plugin.fixInnerSnakeCase(data, 'deep')

    assert.deepStrictEqual(data, [
      {
        kebab_case: 'bar',
        camelCase: 'biz',
        deep: [
          {
            kebabCase: 'bar',
            camelCase: 'biz',
          },
          {
            kebabCase: 'bar',
            camelCase: 'biz',
          },
          {
            kebabCase: 'bar',
            camelCase: 'biz',
          },
        ],
      },
      {
        kebab_case: 'bar',
        camelCase: 'biz',
        deep: [
          {
            kebabCase: 'bar',
            camelCase: 'biz',
          },
          {
            kebabCase: 'bar',
            camelCase: 'biz',
          },
          {
            kebabCase: 'bar',
            camelCase: 'biz',
          },
        ],
      },
      {
        kebab_case: 'bar',
        camelCase: 'biz',
        deep: [
          {
            kebabCase: 'bar',
            camelCase: 'biz',
          },
          {
            kebabCase: 'bar',
            camelCase: 'biz',
          },
          {
            kebabCase: 'bar',
            camelCase: 'biz',
          },
        ],
      },
    ])
  })
})
