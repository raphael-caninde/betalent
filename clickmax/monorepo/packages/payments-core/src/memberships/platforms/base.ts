export interface AddressMembership {
  street?: string | null
  number?: string | null
  complement?: string | null
  neighborhood?: string | null
  city?: string | null
  state?: string | null
  country?: string | null
  zipCode?: string | null
}

export interface PhoneMembership {
  countryCode: string
  areaCode: string
  number: string
}

export interface CreateMembershipUserPayload {
  name: string
  email: string
  document: string | null
  telephone: PhoneMembership | null
  address: AddressMembership | null
}

export interface CreateMembershipOfferPayload {
  platform: string
  url: string | null
  productId: string
  tokens: {
    apiKey: string
    apiSecret: string | null
  }
}

export interface CreateMembershipResponse {
  id: string | null
  full_name: string
  email: string
  last_login: string
  created_at: string | null
  metadata: {
    document: string | null
    phone: string | null
  }
}

export interface ListProductsResponse {
  id: string
  name: string
  ordem: number | null
  category: string | null
}

export interface AstronMembersListProductsResponse {
  id: string
  name: string
}

export interface MemberKitListProductsResponse {
  id: string
  name: string
  description: string
  image_url: string
  page_checkout_url: string
  created_at: string
  updated_at: string
  category: {
    name: string
  }
}

export interface MemberKitCreateResponse {
  full_name: string
  email: string
  bio: string
  profile_image_url: string
  blocked: boolean
  unlimited: boolean
  current_sign_in_at: string
  created_at: string
  updated_at: string
  metadata: {
    cpf_cnpj: string
    phone_local_code: string
    phone_number: string
  }
  enrollments: {
    status: string
    expire_date: string
  }[]
  memberships: {
    status: string
    expire_date: string
  }[]
}

export interface AstronMembersCreateResponse {
  id: string
  name: string
  email: string
  phone: string
  doc_number: string
  session_last_id: string
  time_last_login: string
}

export interface MembershipPlatform {
  createCustomer(
    buyer: CreateMembershipUserPayload,
    offer: CreateMembershipOfferPayload,
  ): Promise<CreateMembershipResponse>
  listProducts(offer: CreateMembershipOfferPayload): Promise<ListProductsResponse[]>
}
