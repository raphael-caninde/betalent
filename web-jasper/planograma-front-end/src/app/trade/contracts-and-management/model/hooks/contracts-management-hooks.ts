import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { ContractsService } from '../../infra/contracts-management'
import type {
  ContractCreate,
  ContractsQueryParams,
  ContractUpdate,
  ShareContractPayload
} from '../models/contracts-management'

export const ContractHooks = {
  tenant: {
    useGetContract: (params: ComputedRef<ContractsQueryParams>, enabled?: ComputedRef<boolean>) => {
      return useQuery({
        queryKey: ['contract', params],
        queryFn: () => ContractsService.list(toValue(params)),
        enabled: () => {
          return enabled?.value
        }
      })
    },
    useCreateContract: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: (contractData: ContractCreate) => ContractsService.create(contractData),
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['contract'] })
          queryClient.invalidateQueries({ queryKey: ['negotiation'] })

          success(`O contrato foi criado com sucesso!.`)
        },
        onError: (err) => {
          error('Erro ao criar contrato', err.message)
        }
      })
    },
    useDeleteContract: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: (id: number) => ContractsService.delete(id),
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['contract'] })
          success('Contrato excluído!', `O contrato foi excluído.`)
        },
        onError: (err) => {
          error('Erro ao excluir o contrato', err.message)
        }
      })
    },
    useShareContract: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: (shareContract: ShareContractPayload) =>
          ContractsService.shareContract(shareContract),
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['contract'] })
          success(`Email enviado!`, `O email foi enviado com sucesso.`)
        },
        onError: (err) => {
          error('Erro ao enviar email', err.message)
        }
      })
    },
    useUpdateContract: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()

      return useMutation({
        mutationFn: ({
          contractId,
          contractData
        }: {
          contractId: number
          contractData: ContractUpdate
        }) => ContractsService.update({ contractId, contractData }),
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['contract'] })
          success(`Atualizado!`, `Atualizado com sucesso!`)
        },
        onError: (err) => {
          error('Erro ao enviar email', err.message)
        }
      })
    },
    useSendSignature: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: ({ contractId, signers }: { contractId: number; signers: string[] }) =>
          ContractsService.sendSignature({ contractId, signers }),
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['contract'] })
          success(`Email enviado!`, `O email foi enviado com sucesso.`)
        },
        onError: (err) => {
          error('Erro ao enviar email', err.message)
        }
      })
    },
    useGetSingleContract: (id: number) => {
      return useQuery({
        queryKey: ['singleContract'],
        queryFn: () => ContractsService.getSingleContract(id),
        enabled: () => {
          return !isNaN(id)
        }
      })
    },
    useGetStatusContract: () => {
      return useQuery({
        queryKey: ['statusContract'],
        queryFn: () => ContractsService.getStatusContract()
      })
    },
    useGetAllContractsTypes: () => {
      return useQuery({
        queryKey: ['allContractsTypes'],
        queryFn: () => ContractsService.getAllContractTypes()
      })
    }
  }
}
