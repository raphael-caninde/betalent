import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient } from '@/core/infra/http-client'
import { useFormatQueryParams } from '@/core/model/hooks/use-format-query-params'
import { metaFromJson } from '@/core/model/models/meta'

import {
  type ContractCreate,
  contractFromJson,
  type ContractResponse,
  type ContractsQueryParams,
  type ContractUpdate,
  type SendSignaturePayload,
  type ShareContractPayload
} from '../model/models/contracts-management'

export const ContractsService = {
  list: async (params: ContractsQueryParams) => {
    const queryParamsFormatted = useFormatQueryParams(params)

    try {
      const { data } = await HttpClient.get<{
        data: ContractResponse[]
        meta: Record<any, any>
      }>(`/trade/contract`, {
        params: queryParamsFormatted
      })

      const contract = data.data.map((contract) => contractFromJson(contract))
      const meta = metaFromJson(data.meta)
      return { data: contract, meta }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  create: async (contractData: ContractCreate) => {
    const formData = new FormData()
    if (contractData.file) {
      formData.append('file', contractData.file)
      formData.append('is_pdf', 'true')
      formData.append('type', 'pdf')
      formData.append('name', contractData.name ?? '')
      formData.append('buyer', contractData.buyer ?? '')
      formData.append('contract', contractData.contract ?? '')
      contractData.negotiation_id &&
        formData.append('negotiation_id', String(contractData.negotiation_id) ?? '')
      formData.append('negotiation_type', contractData.negotiation_type ?? '')
    }

    try {
      const { data } = await HttpClient.post<{
        data: ContractResponse
      }>('trade/contract', contractData.file ? formData : contractData)

      return contractFromJson(data.data)
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  delete: async (negotiationId: number) => {
    try {
      const { data } = await HttpClient.delete(`/trade/contract/${negotiationId}`)

      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  shareContract: async (shareContract: ShareContractPayload) => {
    try {
      const data = await HttpClient.post(`/trade/contract/${shareContract.contractId}/send-email`, {
        contract_id: shareContract.contractId,
        email: shareContract.email,
        message: shareContract.message
      })
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  update: async ({
    contractId,
    contractData
  }: {
    contractId: number
    contractData: ContractUpdate
  }) => {
    try {
      const response = await HttpClient.patch<{ success: string }>(
        `/trade/contract/${contractId}`,
        contractData
      )
      return response.data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  sendSignature: async (sendSignature: SendSignaturePayload) => {
    try {
      const data = await HttpClient.post(
        `/trade/contract/${sendSignature.contractId}/send-to-signature`,
        {
          contract_id: sendSignature.contractId,
          signers: sendSignature.signers
        }
      )
      return data
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  getSingleContract: async (id: number) => {
    try {
      const { data } = await HttpClient.get<{
        data: ContractResponse
        meta: Record<any, any>
      }>(`/trade/contract/${id}`)

      const contract = contractFromJson(data.data)
      const meta = metaFromJson(data.meta)
      return { data: contract, meta }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  getStatusContract: async () => {
    try {
      const { data } = await HttpClient.get<{ data: Array<string> }>(`/trade/contract/status/all`)

      const labels: Record<string, string> = {
        signed: 'Assinado',
        pending_signature: 'Aguardando Assinatura',
        not_sent: 'Não enviado',
        draft: 'Rascunho'
      }

      const contractStatus = data.data.map((type) => {
        return { label: labels[type], value: type }
      })

      return contractStatus
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  getAllContractTypes: async () => {
    try {
      const { data } = await HttpClient.get<{ data: Array<string> }>(`/trade/contract/types/all`)

      const labels: Record<string, string> = {
        pdf: 'PDF',
        text: 'Texto',
        template: 'Modelos'
      }

      const contractTypes = data.data.map((type) => {
        return { label: labels[type], value: type }
      })

      return contractTypes
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  }
}
