import Factory from '@ioc:Adonis/Lucid/Factory'
import { DateTime } from 'luxon'

import Client from 'App/Models/Client'
import ClientCart from 'App/Models/ClientCart'
import Event from 'App/Models/Event'
import Image from 'App/Models/Image'
import Product, { Type } from 'App/Models/Product'
import ProductSubType from 'App/Models/ProductSubType'
import Team from 'App/Models/Team'
import User, { Role } from 'App/Models/User'

export const ImageFactory = Factory.define(Image, ({ faker }) => {
  return {
    code: faker.random.numeric(4),
    takenAt: DateTime.fromISO(faker.date.recent().toISOString()),
    previewLink: faker.internet.domainName(),
    group: faker.helpers.arrayElement(['1', '2', '3']),
  }
})
  .relation('event', () => EventFactory)
  .build()

export const EventFactory = Factory.define(Event, ({ faker }) => {
  return {
    title: faker.random.word(),
    occurredAt: DateTime.fromISO(faker.date.recent().toISOString()),
  }
}).build()

export const UserFactory = Factory.define(User, ({ faker }) => {
  return {
    name: faker.name.fullName(),
    role: faker.helpers.arrayElement(['admin', 'master', 'photographer']) as Role,
    email: faker.internet.email(),
    password: faker.internet.password(),
  }
})
  .state('admin', (user) => (user.role = 'admin'))
  .state('master', (user) => (user.role = 'master'))
  .state('photographer', (user) => (user.role = 'photographer'))
  .relation('images', () => ImageFactory)
  .build()

export const TeamFactory = Factory.define(Team, ({ faker }) => {
  return {
    name: faker.random.word(),
  }
})
  .relation('users', () => UserFactory)
  .relation('events', () => EventFactory)
  .build()

export const ClientFactory = Factory.define(Client, ({ faker }) => {
  return {
    name: faker.name.fullName(),
    password: faker.internet.password(),
    email: faker.internet.email(),
  }
}).build()

export const ClientCartFactory = Factory.define(ClientCart, () => {
  return {
    items: { image: [], digital: [], physical: [] },
  }
})
  .relation('client', () => ClientFactory)
  .build()

export const ProductSubTypeFactory = Factory.define(ProductSubType, ({ faker }) => {
  return {
    name: faker.random.word(),
  }
}).build()

export const ProductFactory = Factory.define(Product, ({ faker }) => {
  return {
    name: faker.random.word(),
    daysToDeliver: Number(faker.random.numeric()),
    price: Number(faker.commerce.price()),
    type: faker.helpers.arrayElement(['physical']) as Type,
  }
})
  .relation('subType', () => ProductSubTypeFactory)
  .build()
