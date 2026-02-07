import { randomUUID } from 'node:crypto'
import { getOrCreateLead } from '../util/lead.js'

export const cluster = false

export default ({ dbWebhook: { Query } }) => {
  return async function({ data: { incomingId, ownerId, body, headers } }) {
    await new Query({ tableName: 'IncomingRecords' })
      .insert({
        id: randomUUID(),
        incoming_id: incomingId,
        current_status: 'COMPLETED',
        body,
        headers,
      })
      .run()

    const telephone = extractTelephoneNumber(body)

    const leadPayload = {
      email: body.email,
      name: `${body.first} ${body.last}`,
      ...(telephone && { telephone }),
    }

    const webinarId = extractWebinarId(body)
    const attended = body.attended_webinar
    const clickedOffer = body.clicked_webinar_offer
    const viewPercentage = getViewPercentageStatus(body)

    const tagNames = [
      'Webinar Webinarkit',
      `WebinarKit ${webinarId} | Inscrito`,
      `WebinarKit ${webinarId} | Inscrito ${formatDateUTC(body.date_iso)}`,
    ]

    attended && tagNames.push(`WebinarKit ${webinarId} | ${clickedOffer ? 'Clicou na oferta' : 'Não clicou na oferta'}`)
    viewPercentage && tagNames.push(`WebinarKit ${webinarId} | ${viewPercentage}`)

    await getOrCreateLead({ lead: leadPayload, ownerId, tagNames })
  }

  function formatDateUTC(isoDateString) {
    const date = new Date(isoDateString)

    const day = String(date.getUTCDate()).padStart(2, '0')
    const month = String(date.getUTCMonth() + 1).padStart(2, '0')
    const year = date.getUTCFullYear()

    const hours = String(date.getUTCHours()).padStart(2, '0')
    const minutes = String(date.getUTCMinutes()).padStart(2, '0')

    return `${day}/${month}/${year} ${hours}:${minutes}`
  }

  function extractTelephoneNumber(
    body,
  ) {
    const telephoneFields = ['phone', 'customField1', 'customField2', 'customField3', 'customField4', 'customField5']
    const telephoneRegex = /^\d+$/

    for (const field of telephoneFields) {
      if (body[field] && typeof body[field] === 'string' && telephoneRegex.test(body[field])) {
        const phoneCountryCode = body.phoneCountryCode || ''
        const cleanCountryCode = phoneCountryCode.replace(/\+/g, '')

        let telephone = body[field]

        if (cleanCountryCode && !telephone.startsWith(cleanCountryCode)) {
          telephone = cleanCountryCode + telephone
        }

        if (telephone.length <= 20) {
          return telephone
        }
      }
    }

    return null
  }

  function extractWebinarId(body) {
    if (body.url) {
      const urlMatch = body.url.match(/\/webinar\/thankyou\/([^\/\?]+)/)
      if (urlMatch) return urlMatch[1].slice(-4).toUpperCase()
    }

    if (body.replay_url) {
      const replayMatch = body.replay_url.match(/\/replay\/([^\/\?]+)/)
      if (replayMatch) return replayMatch[1].slice(-4).toUpperCase()
    }

    return ''
  }

  function getViewPercentageStatus(body) {
    const percentage = body.webinar_view_percentage

    if (percentage === undefined || percentage === null || percentage === 0) {
      return null
    }

    if (percentage === 100) {
      return 'Viu 100%'
    }

    if (percentage > 50) {
      return 'Viu mais de 50%'
    }

    if (percentage > 10) {
      return 'Viu até 50%'
    }

    return 'Viu até 10%'
  }
}
