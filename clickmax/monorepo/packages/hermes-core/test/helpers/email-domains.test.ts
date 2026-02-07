import { describe, expect, test } from 'vitest'
import {
  getEmailDomain,
  getReturnPathDomain,
  getSubdomains,
} from '../../src/providers/email/util.js'

const data = {
  'www.example.com': {
    emailDomain: 'example.com',
    returnPathDomain: 'cm-bounces.example.com',
    subdomains: '',
  },
  'example.com': {
    emailDomain: 'example.com',
    returnPathDomain: 'cm-bounces.example.com',
    subdomains: '',
  },
  'www.sub.example.com': {
    emailDomain: 'sub.example.com',
    returnPathDomain: 'cm-bounces.sub.example.com',
    subdomains: 'sub',
  },
  'sub.example.com': {
    emailDomain: 'sub.example.com',
    returnPathDomain: 'cm-bounces.sub.example.com',
    subdomains: 'sub',
  },
  'sub.example.com.br': {
    emailDomain: 'sub.example.com.br',
    returnPathDomain: 'cm-bounces.sub.example.com.br',
    subdomains: 'sub',
  },
  'www.sub.example.com.br': {
    emailDomain: 'sub.example.com.br',
    returnPathDomain: 'cm-bounces.sub.example.com.br',
    subdomains: 'sub',
  },
  'sub.www.example.com': {
    emailDomain: 'sub.www.example.com',
    returnPathDomain: 'cm-bounces.sub.www.example.com',
    subdomains: 'sub.www',
  },
}

describe('Test domain functions', () => {
  for (const domain in data) {
    test(domain, () => {
      const { emailDomain, returnPathDomain, subdomains } = data[domain as 'example.com']!

      expect(getEmailDomain(domain)).toBe(emailDomain)
      expect(getReturnPathDomain(domain)).toBe(returnPathDomain)
      expect(getSubdomains(domain)).toEqual(subdomains)
    })
  }
})
