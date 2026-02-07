import { fakerPT_BR as faker } from '@faker-js/faker'
// @ts-expect-error
import * as fakerBr from 'faker-br'

export const generateBuyerOptions = () => {
  return {
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    email: faker.internet.email(),
    address: {
      city: faker.location.city(),
      country: faker.location.countryCode(),
      state: 'RS',
      street: faker.location.streetAddress(),
      number: faker.location.buildingNumber(),
      neighborhood: faker.location.county(),
      zipCode: faker.location.zipCode(),
      complement: faker.location.secondaryAddress(),
      referencePoint: faker.location.secondaryAddress(),
    },
    document: fakerBr.br.cpf(),
    telephone: {
      areaCode: String(Math.floor(Math.random() * 89) + 11),
      countryCode: String(Math.floor(Math.random() * 999) + 1),
      number: String(Math.floor(Math.random() * 1000000000) + 900000000),
    },
  }
}
