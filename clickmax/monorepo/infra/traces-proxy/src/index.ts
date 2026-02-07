const AllowedOrigin = /^https:\/\/\w+\.clickmax\.(io|dev)/

// https://docs.sentry.io/platforms/javascript/troubleshooting/#using-the-tunnel-option
async function submit(body: ArrayBuffer, env: Env) {
  const envelope = new TextDecoder().decode(body)
  const piece = envelope.split('\n')[0]!
  const header = JSON.parse(piece)
  const dsn = new URL(header.dsn)
  const project_id = dsn.pathname?.replace('/', '')!
  if (dsn.hostname !== env.SENTRY_HOST) {
    throw new Error(`Invalid sentry hostname: ${dsn.hostname}`)
  }
  if (!project_id || env.SENTRY_PROJECT_ID !== project_id) {
    throw new Error(`Invalid sentry project id: ${project_id}`)
  }

  const response = await fetch(`https://${env.SENTRY_HOST}/api/${project_id}/envelope/`, {
    method: 'POST',
    body,
  })

  if (!response.ok) {
    console.error('Error sending data to Sentry', {
      status: response.status,
      statusText: response.statusText,
      body:
        response.headers.get('Content-Type') === 'application/json'
          ? await response.json()
          : await response.text(),
    })
  }
}

export default {
  async fetch(request, env, ctx) {
    let headers: Record<string, string> | undefined
    const origin = request.headers.get('Origin')

    if (origin && AllowedOrigin.test(origin)) {
      headers = {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Credentials': 'true',
        'Access-Control-Max-Age': '86400',
      }
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers,
      })
    }

    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', {
        status: 405,
        headers: {
          ...headers,
          Allow: 'POST, OPTIONS',
        },
      })
    }

    // Do not block the request while we wait for the response
    ctx.waitUntil(submit(await request.arrayBuffer(), env))

    return new Response(null, {
      status: 200,
      headers,
    })
  },
} satisfies ExportedHandler<Env>
