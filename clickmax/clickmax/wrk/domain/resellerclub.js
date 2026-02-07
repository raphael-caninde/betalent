import querystring from 'node:querystring'

export const cluster = false

export default ({ Query, config }) => {
  return async function(job) {
    const { domainId, domainName: fullDomainName } = job.data

    const [domain] = await new Query({ tableName: 'Domains' })
      .where({
        id: domainId,
      })
      .fetch()
      .run()

    if (!domain.options.order_id) {
      return { msg: 'without order id' }
    }

    const domainName = fullDomainName.replace('www.', '')

    {
      const allIpv4 = await listIpv4Records({ domainName })

      const { recsonpage, recsindb, ...json } = await allIpv4.json()

      if (allIpv4.status !== 200) {
        return { status: allIpv4.status, json }
      }

      const records = Object.values(json)
        .filter(d => d.host === '@')
        .map((d) => {
          return new Promise((resolve, reject) => {
            return deleteIpv4Record({ domainName, value: d.value })
              .then(resolve)
              .catch(reject)
          })
        })

      await Promise.all(records)
    }

    {
      const response = await addIpv4Record({ domainName })

      const json = await response.json()

      if (response.status !== 200) {
        return { status: response.status, json }
      }
    }

    {
      const allCname = await listCnameRecords({ domainName })

      const { recsonpage, recsindb, ...json } = await allCname.json()

      if (allCname.status !== 200) {
        return { status: allCname.status, json }
      }

      const records = Object.values(json)
        .filter(d => d.host === 'www')
        .map((d) => {
          return new Promise((resolve, reject) => {
            return deleteCnameRecord({ domainName, value: d.value })
              .then(resolve)
              .catch(reject)
          })
        })

      await Promise.all(records)
    }

    {
      const response = await addCnameRecord({ domainName })

      const json = await response.json()

      if (response.status !== 200) {
        return { status: response.status, json }
      }
    }
  }

  function listIpv4Records({ domainName }) {
    const data = querystring.stringify({
      'auth-userid': env.CLICKMAX_WORKERS_SELLER_CLUB_USER_ID,
      'api-key': env.CLICKMAX_WORKERS_SELLER_CLUB_TOKEN,
      'domain-name': domainName,
      type: 'A',
      'no-of-records': 50,
      'page-no': 1,
    })

    return api(`${env.CLICKMAX_WORKERS_SELLER_CLUB_API}dns/manage/search-records.json?${data}`)
  }

  function listCnameRecords({ domainName }) {
    const data = querystring.stringify({
      'auth-userid': env.CLICKMAX_WORKERS_SELLER_CLUB_USER_ID,
      'api-key': env.CLICKMAX_WORKERS_SELLER_CLUB_TOKEN,
      'domain-name': domainName,
      type: 'CNAME',
      'no-of-records': 50,
      'page-no': 1,
    })

    return api(`${env.CLICKMAX_WORKERS_SELLER_CLUB_API}dns/manage/search-records.json?${data}`)
  }

  function deleteIpv4Record({ domainName, value }) {
    const data = querystring.stringify({
      'auth-userid': env.CLICKMAX_WORKERS_SELLER_CLUB_USER_ID,
      'api-key': env.CLICKMAX_WORKERS_SELLER_CLUB_TOKEN,
      'domain-name': domainName,
      value,
      host: '@',
    })

    return api(`${env.CLICKMAX_WORKERS_SELLER_CLUB_API}dns/manage/delete-ipv4-record.json?${data}`)
  }

  function deleteCnameRecord({ domainName, value }) {
    const data = querystring.stringify({
      'auth-userid': env.CLICKMAX_WORKERS_SELLER_CLUB_USER_ID,
      'api-key': env.CLICKMAX_WORKERS_SELLER_CLUB_TOKEN,
      'domain-name': domainName,
      value,
      host: 'www',
    })

    return api(`${env.CLICKMAX_WORKERS_SELLER_CLUB_API}dns/manage/delete-cname-record.json?${data}`)
  }

  function addIpv4Record({ domainName }) {
    const data = querystring.stringify({
      'auth-userid': env.CLICKMAX_WORKERS_SELLER_CLUB_USER_ID,
      'api-key': env.CLICKMAX_WORKERS_SELLER_CLUB_TOKEN,
      'domain-name': domainName,
      value: env.CLICKMAX_WORKERS_SSL_IP,
      host: '@',
    })

    return api(`${env.CLICKMAX_WORKERS_SELLER_CLUB_API}dns/manage/add-ipv4-record.json?${data}`)
  }

  function addCnameRecord({ domainName }) {
    const data = querystring.stringify({
      'auth-userid': env.CLICKMAX_WORKERS_SELLER_CLUB_USER_ID,
      'api-key': env.CLICKMAX_WORKERS_SELLER_CLUB_TOKEN,
      'domain-name': domainName,
      value: env.CLICKMAX_WORKERS_SSL_CNAME,
      host: 'www',
    })

    return api(`${env.CLICKMAX_WORKERS_SELLER_CLUB_API}dns/manage/add-cname-record.json?${data}`)
  }

  function api(url) {
    return fetch(url, {
      headers: {
        Accept: 'application/json',
      },
    })
  }
}
