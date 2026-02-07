export default async function sendMail(data) {
  const response = await fetch(
    `${env.CLICKMAX_HERMES_API_URL}/email-stream/clickmax/individual-template`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    },
  )

  if (!response.ok) {
    // print response
    let data = await response.text()
    try {
      data = JSON.parse(data)
    } catch (e) {}

    const error = new Error('Failed to send email')
    error.data = data
    console.error(error)
    throw error
  }

  return response
}
