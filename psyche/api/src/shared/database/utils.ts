import {
  type SchemaOptions,
  type Static,
  type TDate,
  type TNull,
  type TSchema,
  type TUnion,
  Type,
} from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'
import type { Selectable } from 'kysely'

export type EnvSchema = Static<typeof EnvSchema>
export const EnvSchema = StringEnum(['development', 'staging', 'production', 'test'], {
  default: 'development',
})

export type LogLevelSchema = Static<typeof LogLevelSchema>
export const LogLevelSchema = StringEnum(['trace', 'debug', 'info', 'warn', 'error', 'fatal'], {
  default: 'trace',
})

/**
 * Typebox Type.Date usa um tipo inválido `type: 'Date'` no lugar de `type: 'string', format: 'date-time'`
 */
export const DateSchema = Type.String({ format: 'date-time' }) as unknown as TDate

/**
 * Esquema de validação para um UUID
 */
export const Uuid = Type.String({ format: 'uuid', minLength: 36, maxLength: 36 })

/**
 * Esquema de validação para um e-mail
 */
export const EmailSchema = Type.String({
  format: 'email',
  minLength: 5,
  maxLength: 255,
  examples: ['user@psyche.localhost'],
})

/**
 * Esquema de validação para um id
 */
export const IdSchema = Type.Object({ id: Uuid })

/**
 * Esquema de validação para um password
 */
export const PasswordSchema = Type.String({
  minLength: 8,
  // TODO: descomentar depois do evento
  pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@#$%^&*!,.?]).{8,}$/.source,
  examples: ['123456aB!'],
})

export const PhoneSchema = Type.String({
  minLength: 11,
  maxLength: 11,
  pattern: /^\d{11}$/.source,
  examples: ['11912345678'],
})

/**
 * Apenas uma função sem retorno para fazer o TS checar a igualdade de tipos.
 *
 * @internal
 */
export function assertSchema<_T extends Selectable<U>, U>() {}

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
