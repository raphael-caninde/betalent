import type { UnknownRow } from 'kysely'
import { CamelCasePlugin } from 'kysely'

/** A custom camel case plugin with {@link rowMapper} method as public. */
export class CustomCamelCasePlugin extends CamelCasePlugin {
  constructor() {
    super({ maintainNestedObjectKeys: true })

    this.fixInnerSnakeCase = this.fixInnerSnakeCase.bind(this)
  }

  protected override snakeCase(str: string): string {
    if (/^[A-Z]/.test(str)) {
      return str
    }

    return super.snakeCase(str)
  }

  /**
   * Fixes `M` **or `M[]`** with key `F` to each `M[F]` or `M[F][]` by converting snake case to camel case.
   */
  fixInnerSnakeCase<F extends string, M extends { [key in F]: UnknownRow | UnknownRow[] | null }>(
    models: M | M[],
    field: F,
  ) {
    if (Array.isArray(models)) {
      for (const model of models) {
        this.#fixSnakeCase(model, field)
      }
    } else {
      this.#fixSnakeCase(models, field)
    }
  }

  /**
   * Fixes `M` with key `F` to each `M[F]` or `M[F][]` by converting snake case to camel case.
   */
  #fixSnakeCase<F extends string, M extends { [key in F]: UnknownRow | UnknownRow[] | null }>(
    models: M,
    field: F,
  ) {
    if (Array.isArray(models[field])) {
      for (let i = 0; i < models[field]!.length; i++) {
        if (this.#isPlainObject(models[field]![i])) {
          models[field][i] = this.mapRow(models[field]![i])
        }
      }
    } else if (this.#isPlainObject(models[field])) {
      models[field] = this.mapRow(models[field]!) as M[F]
    }
  }

  #isPlainObject(obj: unknown): obj is Record<string, unknown> {
    return typeof obj === 'object' && obj !== null
  }
}
