import sendMail from './api.js'

export const config = {
  repeat: {
    pattern: '0 0 8 * * *',
  },
}

const EMAIL_REPORTS = 'financeiro@bilhon.tech'
export default () => {
  return async function() {
    if (process.env.CLICKMAX_ENV !== 'production') {
      throw new Error('This file should not be executed in test context')
    }

    const headers = { [env.CLICKMAX_INTERNAL_HEADER]: env.CLICKMAX_INTERNAL_SECRET }
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const formattedDate = yesterday.toISOString().split('T')[0]

    const response = await fetch(
      `${env.CLICKMAX_PAYMENTS_API_URL}/reports/subscriptions?startDate=${formattedDate}&endDate=${formattedDate}`,
      {
        method: 'GET',
        headers,
      },
    )

    if (!response.ok) {
      throw new Error(`Erro ao buscar relatórios de assinaturas: ${response.statusText}`)
    }

    const data = await response.json()

    const jsonToCsv = (json) => {
      const csvRows = []
      const headers = Object.keys(json[0])
      csvRows.push(headers.join(','))

      for (const row of json) {
        csvRows.push(headers.map(header => JSON.stringify(row[header], replacer)).join(','))
      }

      return csvRows.join('\n')
    }

    const csvData = jsonToCsv(data)

    const base64Content = Buffer.from(csvData).toString('base64')
    return sendMail({
      template: {
        alias: 'cm-report-subscriptions',
        model: {},
      },
      attachments: {
        name: `subscriptions_report_${formattedDate}.csv`,
        content: base64Content,
        contentType: 'text/csv',
      },
      from: env.CLICKMAX_LIB_MAIL_FROM,
      to: EMAIL_REPORTS,
      messageStream: 'outbound',
    })
  }
}

const replacer = (key, value) => {
  return value === null ? '' : value
}
