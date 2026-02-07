const buildPayload = (payloadList, filterState, defaultPayload = { page: 1, perPage: 10 }) => {
  const payload = { ...defaultPayload }

  payloadList.forEach((payloadList) => {
    if (filterState && filterState[payloadList]?.length > 0) {
      payload[payloadList] = Array.isArray(filterState[payloadList]) ? filterState[payloadList].join(',') : filterState[payloadList]
    }
  })

  return payload
}

export default buildPayload
