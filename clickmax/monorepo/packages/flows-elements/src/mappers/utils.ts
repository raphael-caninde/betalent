import type { StepSchema } from '../steps/steps.js'

/**
 * Returns the type for a specific step
 *
 * @internal
 */
export type StepForType<K extends StepSchema['type']> = Extract<StepSchema, { type: K }>

/** @internal */
export type Obj = Record<string, unknown>

/** @internal */
export type ValidInput = true | 'remove'

/** @internal */
export type SchemaKeys<X extends Obj | undefined, V = ValidInput> = {
  [I in keyof X]?: X[I] extends Obj | undefined
    ? SchemaKeys<Exclude<X[I], undefined>>
    : X[I] extends (Obj | undefined)[]
      ? {
          /** Para um item especifico */
          [J in keyof X[I] & number]: SchemaKeys<Exclude<X[I][J], undefined>>
        } /** @internal Para todos (apenas usado no fields.ts) */ & {
          _?: SchemaKeys<Exclude<X[I][number], undefined>>
        }
      : V
}

/** @internal */
export type ExtractTrueKeys<T> = {
  [K in keyof T]: T[K] extends { [key: string]: any }
    ? ExtractTrueKeys<T[K]> // Recurse if the value is an object
    : T[K] extends true
      ? K // Include the key if the value is true
      : never // Exclude if the value is not true
}[keyof T]

/** @internal */
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends Obj
    ? DeepPartial<T[P]>
    : T[P] extends (infer U)[]
      ? DeepPartial<U>[]
      : T[P]
}

/**
 * Only asserts types at compile time.
 *
 * @internal
 */
export function assertType<
  X,
  Y,
  R = (<T>() => T extends X ? 1 : 2) extends <T>() => T extends Y ? 1 : 2 ? true : false,
>(_: R extends true ? true : 'Type mismatch') {}

export function hasKeys(obj: any) {
  for (const _ in obj) {
    return true
  }

  return false
}
