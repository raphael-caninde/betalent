import { type Static, type TSchema, Type } from '@sinclair/typebox'
import { Ajv } from 'ajv'
import addFormats from 'ajv-formats'
import { Env } from '../../util/environment.js'
import type {
  CreateMembershipOfferPayload,
  CreateMembershipResponse,
  CreateMembershipUserPayload,
  ListProductsResponse,
  MemberKitCreateResponse,
  MemberKitListProductsResponse,
  MembershipPlatform,
} from './base.js'

const ajv = new Ajv()
addFormats.default(ajv)

function transformResponse(platformResponse: MemberKitCreateResponse): CreateMembershipResponse {
  return {
    id: '',
    full_name: platformResponse.full_name,
    email: platformResponse.email,
    last_login: platformResponse.current_sign_in_at,
    created_at: platformResponse.created_at,
    metadata: {
      document: platformResponse.metadata?.cpf_cnpj || '',
      phone: `${platformResponse.metadata?.phone_local_code || ''}${
        platformResponse.metadata?.phone_number || ''
      }`,
    },
  }
}

function transformListResponse(
  platformResponse: MemberKitListProductsResponse[],
): ListProductsResponse[] {
  return platformResponse.map((product) => ({
    id: product.id,
    name: product.name,
    ordem: null,
    category: product.category.name,
  }))
}

export const CreateCustomerMemberkitResponseSchema = Type.Object({
  full_name: Type.String(),
  email: Type.String(),
  bio: Type.String(),
  profile_image_url: Type.String(),
  blocked: Type.Boolean(),
  unlimited: Type.Boolean(),
  current_sign_in_at: Type.String({ format: 'date-time' }),
  created_at: Type.String({ format: 'date-time' }),
  updated_at: Type.String({ format: 'date-time' }),
  metadata: Type.Object({
    cpf_cnpj: Type.String(),
    phone_local_code: Type.String(),
    phone_number: Type.String(),
  }),
  enrollments: Type.Array(
    Type.Object({
      status: Type.String(),
      expire_date: Type.String({ format: 'date' }),
    }),
  ),
  memberships: Type.Array(
    Type.Object({
      status: Type.String(),
      expire_date: Type.String({ format: 'date-time' }),
    }),
  ),
})

export const ListProductsMemberkitResponseSchema = Type.Array(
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

export class MemberKit implements MembershipPlatform {
  private constructor() {}

  private api!: <T extends TSchema>(
    url: string,
    responseSchema: T,
    opts?: RequestInit,
  ) => Promise<Static<T>>

  static async createConnection(logger: (...args: Array<unknown>) => unknown = console.log) {
    const formattedBaseUrl = Env.MEMBERKIT_BASE_URL.replace(/\/$/, '')

    const instance = new MemberKit()

    instance.api = async <T extends TSchema>(url: string, schema: T, opts?: RequestInit) => {
      const formattedUrl = `${formattedBaseUrl}/api/v1/${url.replace(/^\//, '')}`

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
    const response = await this.api('/users', CreateCustomerMemberkitResponseSchema, {
      method: 'POST',
      headers: {
        api_key: offer.tokens.apiKey,
      },
      body: JSON.stringify({
        full_name: buyer.name,
        email: buyer.email,
        status: 'active',
        cpf_cnpj: buyer.document,
        phone_local_code: buyer.telephone?.areaCode,
        phone_number: buyer.telephone?.number,
        classroom_ids: [offer.productId],
      }),
    })

    return transformResponse(response)
  }

  async listProducts(offer: CreateMembershipOfferPayload): Promise<ListProductsResponse[]> {
    const response = await this.api('/courses', ListProductsMemberkitResponseSchema, {
      method: 'GET',
      headers: {
        api_key: offer.tokens.apiKey,
      },
    })

    return transformListResponse(response)
  }
}
