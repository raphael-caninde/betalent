import { createInternalAuthHeaders } from '@clickmax/auth'
import type { ConfigurationSchema } from './configuration.js'
import type { HermesLogger } from './types.js'

/**
 * Verifica se essa url é HTTPS, ou seja, pode ser usada em webhooks
 */
export function isHttps(url: string | boolean): url is string {
  return typeof url === 'string' && url.startsWith('https://')
}

/**
 * Chama um webhook interno.
 */
function callWebhooks(
  urls:
    | { url: string; data?: any; query?: Record<string, string> }
    | { url: string; data?: any; query?: Record<string, string> }[],
  headers: Record<string, string>,
  log: HermesLogger | null,
) {
  // TODO: Validar que url é um URL interno

  if (!Array.isArray(urls)) {
    urls = [urls]
  }

  for (const data of urls) {
    // Ignora URLs de teste
    if (data.url.startsWith('TEST-URL-IGNORE')) {
      continue
    }

    const url = new URL(data.url)

    if (data.query) {
      url.search = new URLSearchParams(data.query).toString()
    }

    // Apenas loga o erro, não interrompe a execução
    // pois foi um erro no serviço externo
    void fetch(url, {
      method: 'POST',
      body: data.data ? JSON.stringify(data.data) : '{}',
      headers: {
        ...headers,
        'content-type': 'application/json; charset=utf-8',
      },
    }).catch((error) => {
      log?.error(error, 'Failed to call webhook')
    })
  }

  log?.info({ urls: urls.map((u) => u.url) }, 'Webhooks called')
}

/**
 * Chama o `replyWebhook` usando o field `reply` usado pelo Clickmax Flows
 */
export function callReplyWebhook(
  url: string,
  reply: string | null,
  nextTargetKey: string | null,
  ownerId: string,
  config: ConfigurationSchema,
  log: HermesLogger | null,
) {
  return callWebhooks(
    {
      url,
      query: nextTargetKey ? { nextTargetKey } : undefined,
      // Este field é uma chave no state no FlowsInstance, não
      // pode ser usado outro valor
      data: reply ? { reply } : undefined,
    },
    createInternalAuthHeaders(config, ownerId),
    log,
  )
}
