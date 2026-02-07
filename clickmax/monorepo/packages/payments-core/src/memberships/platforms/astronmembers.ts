import { type Static, type TSchema, Type } from '@sinclair/typebox'
import { Ajv } from 'ajv'
import addFormats from 'ajv-formats'
import { Env } from '../../util/environment.js'
import type {
  AstronMembersCreateResponse,
  AstronMembersListProductsResponse,
  CreateMembershipOfferPayload,
  CreateMembershipResponse,
  CreateMembershipUserPayload,
  ListProductsResponse,
  MembershipPlatform,
} from './base.js'

const ajv = new Ajv()
addFormats.default(ajv)

function transformCreationResponse(
  platformResponse: AstronMembersCreateResponse,
): CreateMembershipResponse {
  return {
    id: platformResponse.id,
    full_name: platformResponse.name,
    email: platformResponse.email,
    last_login: platformResponse.time_last_login,
    created_at: null,
    metadata: {
      document: platformResponse.doc_number,
      phone: platformResponse.phone,
    },
  }
}

// TODO: CHECK PRODUCT LIST RETURN (NO DOC)
function transformListResponse(
  platformResponse: AstronMembersListProductsResponse[],
): ListProductsResponse[] {
  return platformResponse.map((product) => ({
    id: product.id,
    name: product.name,
    ordem: null,
    category: null,
  }))
}

export const CreateCustomerAstronMembersResponseSchema = Type.Object({
  id: Type.String(),
  name: Type.String(),
  email: Type.String(),
  phone: Type.String(),
  doc_number: Type.String(),
  session_last_id: Type.String(),
  time_last_login: Type.String({ format: 'date-time' }),
})

export const ListProductsAstronMembersResponseSchema = Type.Array(
  Type.Object({
    id: Type.String(),
    name: Type.String(),
    description: Type.String(),
    image_url: Type.String(),
    page_checkout_url: Type.String(),
    created_at: Type.String({ format: 'date-time' }),
    updated_at: Type.String({ format: 'date-time' }),
    category: Type.Object({
      name: Type.String(),
    }),
  }),
)

export class AstronMembers implements MembershipPlatform {
  private constructor() {}

  private api!: <T extends TSchema>(
    url: string,
    responseSchema: T,
    opts?: RequestInit,
  ) => Promise<Static<T>>

  static async createConnection(logger: (...args: Array<unknown>) => unknown = console.log) {
    const formattedBaseUrl = Env.ASTRONMEMBERS_BASE_URL.replace(/\/$/, '')

    const instance = new AstronMembers()

    instance.api = async <T extends TSchema>(url: string, schema: T, opts?: RequestInit) => {
      const formattedUrl = `${formattedBaseUrl}/v1.0/${url.replace(/^\//, '')}`
      const response = await fetch(formattedUrl, {
        ...opts,
        headers: {
          'Content-Type': 'application/json',
          ...opts?.headers,
        },
      })

      if (!response.ok) {
        try {
          const json = await response.json()
          logger(formattedUrl, JSON.stringify(json, null, 2))

          throw new Error(JSON.stringify(json))
        } catch (_error) {
          logger(formattedUrl, response)

          throw new Error(JSON.stringify(response))
        }
      }

      const validate = ajv.compile<T>(schema)

      const json = await response.json()

      if (!validate(json)) {
        throw new Error(validate.errors?.map((error) => error.message).join('\n'))
      }

      return json
    }

    return instance
  }

  async createCustomer(
    buyer: CreateMembershipUserPayload,
    offer: CreateMembershipOfferPayload,
  ): Promise<CreateMembershipResponse> {
    const response = await this.api('/createClubUser', CreateCustomerAstronMembersResponseSchema, {
      method: 'POST',
      headers: {
        am_key: offer.tokens.apiKey,
        am_secret: offer.tokens.apiSecret!,
      },
      body: JSON.stringify({
        club_id: offer.productId,
        name: buyer.name,
        email: buyer.email,
        password: buyer.email,
        send_welcome: 1,
      }),
    })

    return transformCreationResponse(response)
  }

  async listProducts(offer: CreateMembershipOfferPayload): Promise<ListProductsResponse[]> {
    const response = await this.api('/listClubs', ListProductsAstronMembersResponseSchema, {
      method: 'GET',
      headers: {
        am_key: offer.tokens.apiKey,
        am_secret: offer.tokens.apiSecret!,
      },
    })

    return transformListResponse(response)
  }
}
