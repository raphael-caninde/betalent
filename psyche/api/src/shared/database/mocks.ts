import { faker } from '@faker-js/faker/locale/pt_BR'
import type { InsertObject, Selectable } from 'kysely'
import { type DB, MessagesRole, PermissionsAction, PermissionsSubject } from './types.js'

type ResponseMock<TB extends keyof DB> = (
  data?: Partial<Selectable<DB[TB]>>,
) => InsertObject<DB, TB> & { id: string }

export const userMock: ResponseMock<'identity.users'> = ({
  firstName = faker.person.firstName(),
  lastName = faker.person.lastName(),
  ...data
} = {}) => ({
  id: faker.string.uuid(),
  firstName,
  lastName,
  email: faker.internet.email({ firstName, lastName }).toLowerCase(),
  password: faker.internet.password(),
  ...data,
})

export const organizationMock: ResponseMock<'identity.organizations'> = ({ ...data } = {}) => ({
  id: faker.string.uuid(),
  name: faker.company.name(),
  ...data,
})

export const organizationUsersMock: ResponseMock<'identity.organizationUsers'> = (data = {}) => ({
  id: faker.string.uuid(),
  organizationId: faker.string.uuid(),
  userId: faker.string.uuid(),
  ...data,
})

export const chatMock: ResponseMock<'ai.chats'> = ({
  userId = faker.string.uuid(),
  ...data
} = {}) => ({
  id: faker.string.uuid(),
  name: faker.lorem.lines({ min: 1, max: 1 }),
  userId,
  subtitle: faker.lorem.lines({ min: 1, max: 2 }),
  ...data,
})

export const messageMock: ResponseMock<'ai.messages'> = ({
  userId = faker.string.uuid(),
  chatId = faker.string.uuid(),
  role = faker.helpers.enumValue(MessagesRole),
  ...data
} = {}) => ({
  id: faker.string.uuid(),
  chatId,
  userId,
  role,
  content: faker.lorem.lines({ min: 1, max: 1 }),
  order: 2,
  ...data,
})

export const groupMock: ResponseMock<'identity.groups'> = ({ ...data } = {}) => ({
  id: faker.string.uuid(),
  name: faker.company.name(),
  ...data,
})

export const permissionMock: ResponseMock<'identity.permissions'> = ({
  action = faker.helpers.enumValue(PermissionsAction),
  subject = faker.helpers.enumValue(PermissionsSubject),
  conditions = {},
  inverted = false,
  ...data
} = {}) => ({
  id: faker.string.uuid(),
  action,
  subject,
  conditions,
  inverted,
  ...data,
})

export const farmMock: ResponseMock<'farm.farms'> = ({
  name = faker.company.name(),
  organizationId = faker.string.uuid(),
  zipCode = faker.location.zipCode(),
  address = faker.location.streetAddress(),
  neighborhood = faker.location.county(),
  city = faker.location.city(),
  uf = faker.location.state(),
  ...data
} = {}) => ({
  id: faker.string.uuid(),
  name,
  organizationId,
  zipCode,
  address,
  neighborhood,
  city,
  uf,
  ...data,
})

export const fieldPlotMock: ResponseMock<'farm.fieldPlots'> = ({
  name = faker.lorem.words({ min: 1, max: 2 }),
  cropId = faker.string.uuid(),
  variety = faker.lorem.word(),
  notes = faker.lorem.sentence(),
  polygonId = faker.string.uuid(),
  ...data
} = {}) => ({
  id: faker.string.uuid(),
  name,
  cropId,
  variety,
  notes,
  polygonId,
  ...data,
})

export const cropMock: ResponseMock<'farm.crops'> = ({
  key = faker.lorem.word(),
  ...data
} = {}) => ({
  id: faker.string.uuid(),
  key,
  ...data,
})
