import { Env } from './environment.js'

export function definedInProd<T>(name: string): T | undefined {
  if (Env.CLICKMAX_ENV === 'test') {
    return undefined
  }

  throw new Error(`Expected ${name} to be defined in production environment`)
}
