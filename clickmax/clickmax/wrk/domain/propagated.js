import querystring from 'node:querystring'
import { IncomingWebhook } from '@slack/webhook'

export const cluster = false

export default ({ Query, config }) => {
  return async function(job) {
    const { domainId, domainName } = job.data

    if (job.opts.attempts === job.attemptsMade) {
      const [domain] = await new Query({ tableName: 'Domains' })
        .returning('name', 'options')
        .where({
          id: domainId,
        })
        .update({
          status: 'disconnected',
        })
        .run()

      if (domain?.options?.order_id && job.attemptsMade !== 2) {
        const orderId = await getOrderId({ domainName: domain.name.replace('www.', '') })
        const response = await resendVerification({ orderId })
        const json = await response.json()
        await alertDomain({ domainName, message: json.message })
      }

      return { status: 'disconnected' }
    }

    try {
      const response = await fetch(`https://${domainName}?isPropagated=clickmax`, {
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const json = await response.json()

      if (json.clickmax === true) {
        await new Query({ tableName: 'Domains' })
          .where({
            id: domainId,
          })
          .update({
            status: 'connected',
          })
          .run()

        return { status: 'connected' }
      } else {
        throw new Error('Not propagated')
      }
    } catch (error) {
      throw new Error('Not propagated')
    }
  }

  async function getOrderId({ domainName }) {
    const data = querystring.stringify({
      'auth-userid': env.CLICKMAX_WORKERS_SELLER_CLUB_USER_ID,
      'api-key': env.CLICKMAX_WORKERS_SELLER_CLUB_TOKEN,
      'domain-name': domainName,
      'page-no': '1',
      'no-of-records': '50',
    })

    const response = await api(`${env.CLICKMAX_WORKERS_SELLER_CLUB_API}orders/list.json?${data}`)

    const json = await response.json()

    return json?.orderList?.[0]?.orderid
  }

  function resendVerification({ orderId }) {
    const data = querystring.stringify({
      'auth-userid': env.CLICKMAX_WORKERS_SELLER_CLUB_USER_ID,
      'api-key': env.CLICKMAX_WORKERS_SELLER_CLUB_TOKEN,
      'order-id': orderId,
    })

    return api(`${env.CLICKMAX_WORKERS_SELLER_CLUB_API}domains/raa/resend-verification.json?${data}`)
  }

  function api(url) {
    return fetch(url, {
      headers: {
        Accept: 'application/json',
      },
    })
  }

  function alertDomain({ domainName, message }) {
    const webhook = new IncomingWebhook(env.CLICKMAX_WORKERS_SLACK_URL)

    return webhook.send({
      text: `Domain not propagated: ${domainName}`,
      blocks: [
        {
          type: 'header',
          text: {
            type: 'plain_text',
            text: 'Domain not propagated',
            emoji: true,
          },
        },
        {
          type: 'section',
          fields: [
            {
              type: 'mrkdwn',
              text: `*Name*\n<https://${domainName}|${domainName.replace('www.', '')}>`,
            },
            {
              type: 'mrkdwn',
              text: `*ResellerClub*\n${message || 'Email sent'}`,
            },
          ],
        },
        {
          type: 'context',
          elements: [
            {
              type: 'mrkdwn',
              text: 'Engineering Team',
            },
          ],
        },
      ],
    })
  }
}
