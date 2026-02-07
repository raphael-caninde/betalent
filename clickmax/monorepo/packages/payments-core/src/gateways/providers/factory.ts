import type { GatewayProvider } from '../providers/base.js'
import { IoPay } from './iopay.js'
import { Ticto } from './ticto.js'

export interface GatewayProviderParams {
  id: string
  name: string
  endpointUrl: string
  externalId?: string | null
}

export async function getGatewayProvider(gateway: GatewayProviderParams): Promise<GatewayProvider> {
  if (gateway.name === 'iopay') {
    return await IoPay.createConnection(gateway.id, gateway.name, gateway.endpointUrl)
  }

  if (gateway.name === 'ticto') {
    return await Ticto.createConnection(
      gateway.id,
      gateway.name,
      gateway.endpointUrl,
      gateway.externalId!,
    )
  }

  throw new Error('Invalid gateway provider')
}
