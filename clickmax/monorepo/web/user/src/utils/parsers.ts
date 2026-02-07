export interface NameAndValue {
  name: string
  value: string
}

interface KeyAndValue {
  key: string
  value: string
}

interface DomainObject {
  id: string
  name: string
  origin: string
}

interface Domain {
  value: string
  name: string
  originalName: string
  origin: string
}

export const parseStringToNameAndValue = (items: string[] = []): NameAndValue[] => {
  return items.map((item) => ({
    name: item,
    value: item,
  }))
}

export const parseNameAndValueToString = (items: NameAndValue[] = []): string[] => {
  return items.map(({ value }) => value)
}

export const parseArrayToNameAndValue = (items: [string, string][] = []): NameAndValue[] => {
  return items.map(([value, name]) => ({
    name,
    value,
  }))
}

export const parseArrayToKeyAndValue = (items: [string, string][] = []): KeyAndValue[] => {
  return items.map(([key, value]) => ({
    key,
    value,
  }))
}

export const parseObjectToNameAndValue = (
  items: { name: string; id: string }[] = [],
): NameAndValue[] => {
  return items.map((object) => ({
    name: object.name,
    value: object.id,
  }))
}

export const parseObjectDomains = (items: DomainObject[] = []): Domain[] => {
  const domains = items.map((object) => ({
    value: object.id,
    name: object.origin === 'clickmax' ? 'Usar domínio do Clickmax' : object.name,
    originalName: object.name,
    origin: object.origin,
  }))

  domains.sort((a, b) => {
    if (a.origin === 'clickmax') return -1
    if (b.origin === 'clickmax') return 1
    return 0
  })

  return domains
}
