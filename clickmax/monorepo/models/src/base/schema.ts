import {
  type ObjectOptions,
  type SchemaOptions,
  type Static,
  type TDate,
  type TNull,
  type TObject,
  type TProperties,
  type TSchema,
  type TString,
  type TUnion,
  Type,
} from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'

export type ClickmaxLogLevelSchema = Static<typeof ClickmaxLogLevelSchema>
export const ClickmaxLogLevelSchema = StringEnum(
  ['trace', 'debug', 'info', 'warn', 'error', 'fatal'],
  { default: 'trace' },
)

/**
 * Typebox Type.Date usa um tipo inválido `type: 'Date'` no lugar de `type: 'string', format: 'date-time'`
 */
export const DateSchema = Type.String({ format: 'date-time' }) as unknown as TDate

/**
 * Schema para uma string no formato ISO 8601: `YYYY-MM-DDTHH:mm:ss
 */
export const DateStrSchema = Type.String({ format: 'date-time' })

/**
 * Schema para uma string no formato ISO 8601: `YYYY-MM-DDTHH:mm:ss
 */
export const DateOrStrSchema = Type.String({ format: 'date-time' }) as unknown as TUnion<
  [TDate, TString]
>

/**
 * Esquema de validação para um UUID
 */
export const Uuid = Type.String({ format: 'uuid', minLength: 36, maxLength: 36 })

/**
 * Esquema de validação para um NanoId
 */
export const NanoIdSchema = Type.String({ minLength: 16, maxLength: 16 })

/**
 * Esquema de validação para um { id: uuid }
 */
export const IdSchema = Type.Object({ id: Uuid })

/**
 * Esquema de validação para um telefone 554712341234
 */
export const TelephoneSchema = Type.String({ pattern: /^\d+$/.source, maxLength: 20 })

/**
 * Esquema de validação para um email
 */
export const EmailSchema = Type.String({ format: 'email', minLength: 5, maxLength: 255 })

/**
 * Esquema de validação para um número inteiro no formato de string
 */
export const NumericString = Type.String({ pattern: /^[-+]?\d+$/.source })

/**
 * Esquema de validação para um url **https only**
 */
export const HttpsSchema = Type.String({ pattern: /^https:\/\/.+$/.source })

/**
 * Esquema de validação para um url
 */
export const HttpSchema = Type.String({ pattern: /^https?:\/\/.+$/.source })

/**
 * Esquema de validação para a ordenação de uma lista
 */
export const AscDescSchema = StringEnum(['asc', 'desc'])

/**
 * Apenas uma função sem retorno para fazer o TS checar a igualdade de tipos.
 */
export function assertSchema<
  X extends TSchema,
  Y,
  R = (<T>() => T extends Static<X> ? 1 : 2) extends <T>() => T extends Y ? 1 : 2 ? true : false,
>(error: R extends true ? true : 'Os tipos não estão corretos.') {
  return error
}

/**
 * Creates a string enum type.
 *
 * @example
 * ```js
 * input = StringEnum('single', 'married')
 * output = { type: 'string', enum: ['single', 'married'] }
 * ```
 */
export function StringEnum<const T extends string>(values: T[], options?: SchemaOptions) {
  return Type.Union(
    values.map((v) => Type.Literal(v)),
    options,
  )
}

/**
 * Creates a nullable type from a schema.
 *
 * Same as Type.Optional but uses `T | null` as type.
 */
export function Nullable<const T extends TSchema>(schema: T) {
  if ('anyOf' in schema) {
    schema = Value.Clone(schema)
    schema.anyOf.push(Type.Null())
  }

  return Type.Optional(schema) as TUnion<[T, TNull]>
}

/**
 * Creates a Enum Schema for a Record of string values that support `readonly` record fields
 */
export function MakeEnum<const E extends Record<string, string>>(
  values: E,
  options?: SchemaOptions,
) {
  return Type.Enum(values, options)
}

/**
 * Previously `Type.Ref` was used to create a reference to a schema, but it was removed from the library.
 *
 * https://github.com/sinclairzx81/typebox/pull/1069#Ref
 */
export function TRef<T extends TSchema>(schema: T) {
  if (!schema.$id) {
    const error: any = new Error('Reference not found for schema')
    error.schema = schema
    throw error
  }

  return Type.Unsafe<Static<T>>(Type.Ref(schema.$id))
}

/**
 * Returns a strict object in which additional properties are not allowed.
 *
 * https://github.com/sinclairzx81/typebox/issues/1059
 */
export function SObject<Properties extends TProperties>(
  properties: Properties,
  options?: Omit<ObjectOptions, 'additionalProperties'>,
): TObject<Properties> {
  return Type.Object(properties, { ...options, additionalProperties: false })
}

export type ClickmaxKyselyDbOptions = Static<typeof ClickmaxKyselyDbOptions>
export const ClickmaxKyselyDbOptions = Type.Object({
  CLICKMAX_DB_DATABASE: Type.String(),
  CLICKMAX_DB_HOST: Type.String(),
  CLICKMAX_DB_PORT: Type.Number(),
  CLICKMAX_DB_USER: Type.String(),
  CLICKMAX_DB_PASSWORD: Type.String(),
})
