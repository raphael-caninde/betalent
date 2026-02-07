import type { ClickmaxEnvSchema } from '@clickmax/envs'

/**
 * Prefixes a string with the environment name.
 */
export function prefixWithEnv(env: ClickmaxEnvSchema, value: string) {
  let prefix: string

  switch (env) {
    case 'production':
      prefix = 'P'
      break
    case 'staging':
      prefix = 'S'
      break
    case 'prerelease':
      prefix = 'R'
      break
    case 'development':
      prefix = 'D'
      break
    case 'test':
      prefix = 'T'
      break
  }

  return `${prefix} ${value}`
}
