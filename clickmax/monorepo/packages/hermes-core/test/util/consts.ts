import { randomUUID } from 'node:crypto'

export const Constants = {
  domainName: 'bilhon.tech',
  domainBilhonTechPostmarkId: 3020570,
  fakeLeadEmail: 'teste123@gmail.com',
  fakeLeadPhone: '5511999999999',

  toolsSignaturePostmark: {
    postmarkId: 4639919,
    email: 'tools@bilhon.tech',
  },

  generateRandomDomainName() {
    const subdomain = randomUUID()
    const hostname = `${subdomain}.testedomain.com`
    const returnPathDomain = `pm-bounces.${hostname}`
    return {
      subdomain,
      hostname,
      returnPathDomain,
    }
  },
}
