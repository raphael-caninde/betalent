export const cluster = false

const ONE_MINUTE = 1000 * 60

export default ({ config, queues }) => {
  return async function(job) {
    const { domainId, domainName, host } = job.data

    {
      const response = await addCnameRecord({ domainName, host })

      const json = await response.json()

      if (response.status !== 200) {
        return { status: response.status, json }
      } else {
        queues.domain.add(
          'propagated',
          {
            domainId,
            domainName: `${host}.${domainName}`,
          },
          {
            attempts: 13,
            backoff: {
              type: 'exponential',
              delay: ONE_MINUTE, // 1 2 4 8 16 32 64 128 256 512 1024 2048 (somando tudo ~68h)
            },
          },
        )
        return { json }
      }
    }
  }

  function addCnameRecord({ domainName, host }) {
    const data = new URLSearchParams({
      'auth-userid': env.CLICKMAX_WORKERS_SELLER_CLUB_USER_ID,
      'api-key': env.CLICKMAX_WORKERS_SELLER_CLUB_TOKEN,
      'domain-name': domainName,
      value: env.CLICKMAX_WORKERS_SSL_CNAME,
      host,
    })
    return api(`${env.CLICKMAX_WORKERS_SELLER_CLUB_API}dns/manage/add-cname-record.json`, data)
  }

  function api(url, data) {
    return fetch(url, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: data,
    })
  }
}
