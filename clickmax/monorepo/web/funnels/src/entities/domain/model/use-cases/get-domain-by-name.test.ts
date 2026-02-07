import { expect, it } from 'vitest'
import type { Domain } from '../domain-contracts.js'
import { getDomainByNameOrFallback, getDomainFallback } from './get-domain-by-name.js'

it('should get domain by name', () => {
  const domains: Array<Domain> = [
    { id: '1', name: 'clickmax', origin: 'clickmax', pageId: '1' },
    { id: '2', name: 'google', origin: 'google', pageId: '1' },
  ]
  const name = 'clickmax'
  const result = getDomainByNameOrFallback(domains, name)
  expect(result).toEqual({
    id: '1',
    name: 'clickmax',
    origin: 'clickmax',
    pageId: '1',
  })
})

it('should get domain by name with fallback', () => {
  const domains: Array<Domain> = [
    { id: '1', name: 'clickmax', origin: 'clickmax', pageId: '1' },
    { id: '2', name: 'google', origin: 'google', pageId: '1' },
  ]
  const name = 'any'
  const result = getDomainByNameOrFallback(domains, name)
  expect(result).toEqual({
    id: '1',
    name: 'clickmax',
    origin: 'clickmax',
    pageId: '1',
  })
})

it('should get domain fallback', () => {
  const domains: Array<Domain> = [
    { id: '1', name: 'clickmax', origin: 'clickmax', pageId: '1' },
    { id: '2', name: 'google', origin: 'google', pageId: '1' },
  ]
  const result = getDomainFallback(domains)
  expect(result).toEqual({
    id: '1',
    name: 'clickmax',
    origin: 'clickmax',
    pageId: '1',
  })
})
