export const parseStringToNameAndValue = (items = []) => {
  return items.map(item => ({
    name: item,
    value: item
  }))
}

export const parseNameAndValueToString = (items = []) => {
  return items.map(({ value }) => value)
}

export const parseArrayToNameAndValue = (items = []) => {
  return items.map(([value, name]) => {
    return {
      name,
      value
    }
  })
}

export const parseArrayToKeyAndValue = (items = []) => {
  return items.map(([key, value]) => {
    return {
      key,
      value
    }
  })
}

export const parseObjectToNameAndValue = (items = []) => {
  return items.map((object) => {
    return {
      name: object.name,
      value: object.id
    }
  })
}

export const parseObjectDomains = (items = []) => {
  const domains = items.map((object) => {
    return {
      value: object.id,
      name: object.origin === 'clickmax' ? 'Usar domínio do Clickmax' : object.name,
      originalName: object.name,
      origin: object.origin
    }
  })

  domains.sort((a, b) => {
    if (a.origin === 'clickmax') return -1
    if (b.origin === 'clickmax') return 1
    return 0
  })

  return domains
}
