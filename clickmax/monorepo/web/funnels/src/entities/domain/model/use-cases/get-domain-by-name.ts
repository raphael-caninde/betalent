import type { Domain } from '../domain-contracts.js'

export function getDomainFallback(domains: Array<Domain>) {
  return domains.find((current) => current.origin === 'clickmax')
}

export function getDomainByNameOrFallback(domains: Array<Domain>, name: string) {
  const domain = domains.find((current) => current.name === name)
  return domain ?? getDomainFallback(domains)
}
