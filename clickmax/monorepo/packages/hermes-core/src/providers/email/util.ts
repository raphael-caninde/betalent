import type { ClickmaxEnvSchema } from '@clickmax/envs'
import { httpErrors } from '@fastify/sensible'
import { fromUrl, ParseResultType, parseDomain, Validation } from 'parse-domain'

/**
 * Retorna o email sem o possível `www` no começo.
 */
export function getEmailDomain(domain: string) {
  const parsed = parse(domain)

  if (parsed.subDomains[0] === 'www') {
    parsed.subDomains.shift()
  }

  return [...parsed.subDomains, parsed.domain, ...parsed.topLevelDomains].join('.')
}

/**
 * Retorna um subdomínio para ser usado de bounce domain
 */
export function getReturnPathDomain(domain: string) {
  const parsed = parse(domain)

  // remove www
  if (parsed.subDomains[0] === 'www') {
    parsed.subDomains.shift()
  }

  // prefixa cm-bounces
  if (parsed.subDomains[0] !== CLICKMAX_EMAIL_RETURN_PATH) {
    parsed.subDomains.unshift(CLICKMAX_EMAIL_RETURN_PATH)
  }

  return [...parsed.subDomains, parsed.domain, ...parsed.topLevelDomains].join('.')
}

/**
 * Retorna os subdominios de um domínio.
 */
export function getSubdomains(domain: string) {
  const parsed = parse(domain)

  if (parsed.subDomains[0] === 'www') {
    parsed.subDomains.shift()
  }

  return parsed.subDomains.join('.')
}

/**
 * Subdomínio que o clickmax vai usar para ser o DNS do return path do postmark
 */
const CLICKMAX_EMAIL_RETURN_PATH = 'cm-bounces'

/**
 * Faz o parse de um domínio e retorna o resultado.
 */
function parse(domain: string) {
  const parsed = parseDomain(fromUrl(domain), { validation: Validation.Lax })

  if (parsed.type !== ParseResultType.Listed) {
    let msg = `Cannot process ${parsed.type.toLowerCase()} '${domain}' domain provided.`

    if (parsed.type === ParseResultType.Invalid) {
      msg += ` ${parsed.errors.map((e) => e.message).join('')}`
    }

    throw httpErrors.badRequest(msg)
  }

  return parsed
}

/**
 * Retorna a cor usada na interface do postmark
 */
export function getServerColor(env: ClickmaxEnvSchema) {
  switch (env) {
    case 'development':
      return 'grey'
    case 'production':
      return 'red'
    case 'staging':
      return 'yellow'
    case 'prerelease':
      return 'blue'
    case 'test':
      return 'green'
  }
}
