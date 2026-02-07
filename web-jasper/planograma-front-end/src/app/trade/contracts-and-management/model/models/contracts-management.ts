import type { StringFilterOption } from '@/app/planograms/notification/model/models/filter-options'

export interface ContractsQueryParams {
  type?: string | string[]
  period?: Date[]
  status?: string
  search?: string
  paginate?: boolean
  perPage?: number
  orderBy?: string
  orderDirection?: string
  currentPage?: number
  negotiation_type?: string
}

export interface ContractResponse {
  id: number
  buyer: string
  contract: string
  name: string
  is_pdf: string
  status: string
  created_at: string
  updated_at: string
  type: string
  file_url: string
}

export interface Contract {
  id: number
  buyer: string
  contract: string
  name: string
  isPdf: string
  status: string
  createdAt: string
  updatedAt: string
  type: string
  fileUrl: string
}

export function contractFromJson(json: ContractResponse): Contract {
  return {
    id: json.id,
    buyer: json.buyer,
    contract: json.contract,
    name: json.name,
    isPdf: json.is_pdf,
    status: json.status,
    createdAt: json.created_at,
    updatedAt: json.updated_at,
    fileUrl: json.file_url,
    type: json.type
  }
}

export interface TradeContractFilters {
  rangePeriod?: Date[]
  contractStatus?: string
  negotiationType?: string
  contractType?: string
}

export interface TradeContractFilterOptions {
  contractType: Array<StringFilterOption>
  status: Array<StringFilterOption>
}

export interface ContractCreate {
  buyer?: string
  contract?: string
  name?: string
  type?: string
  file?: File
  is_pdf?: boolean
  negotiation_type?: 'trade' | 'retail_media' | 'check_stand'
  negotiation_id?: number
}

export interface ShareContractPayload {
  contractId: number
  email: string[]
  message: string | null
}

export interface ContractUpdate {
  buyer?: string
  contract?: string
  name?: string
  type?: string
}

export interface SendSignaturePayload {
  contractId: number
  signers: string[]
}

export interface ContractNegotiationTypeResponse {
  success: string[]
}

export interface AllContractsTypesResponse {
  success: string[]
}
