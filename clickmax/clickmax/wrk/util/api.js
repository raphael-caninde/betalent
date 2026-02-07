export default async function api({ url, method, headers, payload }) {
  const response = await fetch(url, {
    method,
    headers,
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    const errorData = {
      status: response.status,
      statusText: response.statusText,
    }
    try {
      const json = await response.json()
      errorData.body = json
    } catch (error) {
      errorData.body = 'Failed to parse error response'
    }
    console.error('Error creating user:', errorData)
    throw new Error(`Error creating user: ${JSON.stringify(errorData)}`)
  }
  return response
}
