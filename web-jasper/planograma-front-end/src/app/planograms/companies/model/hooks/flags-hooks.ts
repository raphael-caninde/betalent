import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { FlagService } from '../../infra/flag-service'
import type {
  CompanyCreateFlagData,
  CompanyFlagQueryParams,
  CompanyUpdateFlagData,
  CompanyUpdateFlagImageData
} from '../models/flag'

export const FlagsHooks = {
  webjasper: {
    useActive: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: ({
          companyId,
          flagId
        }: {
          companyId: number
          flagId: number
          flagName: string
        }) => FlagService.webjasper.activate(companyId, flagId),
        onSuccess: (_, { flagName }) => {
          queryClient.invalidateQueries({ queryKey: ['flagsWebJasper'] })
          success(`A bandeira ${flagName} foi ativada.`, 'Bandeira ativada!')
        },
        onError: (err) => {
          error('Erro ao ativar bandeira', err.message)
        }
      })
    },
    useDeactive: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: ({
          companyId,
          flagId
        }: {
          companyId: number
          flagId: number
          flagName: string
        }) => FlagService.webjasper.deactivate(companyId, flagId),
        onSuccess: (_, { flagName }) => {
          queryClient.invalidateQueries({ queryKey: ['flagsWebJasper'] })
          success(`A bandeira ${flagName} foi desativada.`, 'Bandeira desativada!')
        },
        onError: (err) => {
          error('Erro ao desativar bandeira', err.message)
        }
      })
    },
    useGetFlags: (
      companyId: number,
      enabled: ComputedRef<boolean>,
      params?: ComputedRef<CompanyFlagQueryParams>
    ) => {
      return useQuery({
        queryKey: ['flagsWebJasper', params],
        queryFn: () => FlagService.webjasper.list(companyId, toValue(params)),
        enabled: () => {
          return enabled?.value
        }
      })
    },
    useDelete: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: ({
          companyId,
          flagId
        }: {
          companyId: number
          flagId: number
          flagName: string
        }) => FlagService.webjasper.delete(companyId, flagId),
        onSuccess: (_, { flagName }) => {
          queryClient.invalidateQueries({ queryKey: ['flagsWebJasper'] })
          success('Bandeira excluída!', `A bandeira ${flagName} foi excluída.`)
        },
        onError: (err) => {
          error('Erro ao excluir bandeira', err.message)
        }
      })
    },
    useCreate: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: ({
          companyId,
          flagData
        }: {
          companyId: number
          flagData: CompanyCreateFlagData
        }) => FlagService.webjasper.create(companyId, flagData),
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['flagsWebJasper'] })
          success('Bandeira cadastrada!', 'A bandeira foi cadastrada com sucesso.')
        },
        onError: (err) => {
          error('Erro ao cadastrar bandeira', err.message)
        }
      })
    },
    useUpdateImage: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: ({
          companyId,
          flagData
        }: {
          companyId: number
          flagData: CompanyUpdateFlagImageData
        }) => FlagService.webjasper.updateImage(companyId, flagData),
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['flagsWebJasper'] })
          success(
            'Imagem da bandeira atualizada!',
            'A imagem da bandeira foi atualizada com sucesso.'
          )
        },
        onError: (err) => {
          error('Erro ao atualizar imagem da bandeira', err.message)
        }
      })
    },
    useUpdate: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: ({
          companyId,
          flagData
        }: {
          companyId: number
          flagData: CompanyUpdateFlagData
        }) => FlagService.webjasper.update(companyId, flagData),
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['flagsWebJasper'] })
          success('Bandeira atualizada!', 'O nome da bandeira foi atualizado com sucesso.')
        },
        onError: (err) => {
          error('Erro ao atualizar bandeira', err.message)
        }
      })
    }
  },
  tenant: {
    useActive: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: ({ flagId }: { flagId: number; flagName: string }) =>
          FlagService.tenant.activate(flagId),
        onSuccess: (_, { flagName }) => {
          queryClient.invalidateQueries({ queryKey: ['flagsTenant'] })
          success(`A bandeira ${flagName} foi ativada.`, 'Bandeira ativada!')
        },
        onError: (err) => {
          error('Erro ao ativar bandeira', err.message)
        }
      })
    },
    useDeactive: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: ({ flagId }: { flagId: number; flagName: string }) =>
          FlagService.tenant.deactivate(flagId),
        onSuccess: (_, { flagName }) => {
          queryClient.invalidateQueries({ queryKey: ['flagsTenant'] })
          success(`A bandeira ${flagName} foi desativada.`, 'Bandeira desativada!')
        },
        onError: (err) => {
          error('Erro ao desativar bandeira', err.message)
        }
      })
    },
    useGetFlags: (enabled: ComputedRef<boolean>, params?: ComputedRef<CompanyFlagQueryParams>) => {
      return useQuery({
        queryKey: ['flagsTenant', params],
        queryFn: () => FlagService.tenant.list(toValue(params)),
        enabled: () => {
          return enabled?.value
        }
      })
    },
    useDelete: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: ({ flagId }: { flagId: number; flagName: string }) =>
          FlagService.tenant.delete(flagId),
        onSuccess: (_, { flagName }) => {
          queryClient.invalidateQueries({ queryKey: ['flagsTenant'] })
          success('Bandeira excluída!', `A bandeira ${flagName} foi excluída.`)
        },
        onError: (err) => {
          error('Erro ao excluir bandeira', err.message)
        }
      })
    },
    useCreate: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: (flagData: CompanyCreateFlagData) => FlagService.tenant.create(flagData),
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['flagsTenant'] })
          success('Bandeira cadastrada!', 'A bandeira foi cadastrada com sucesso.')
        },
        onError: (err) => {
          error('Erro ao cadastrar bandeira', err.message)
        }
      })
    },
    useGetFlag: (flagId: number, params: ComputedRef<CompanyFlagQueryParams>) => {
      return useQuery({
        queryKey: ['flag', flagId, params],
        queryFn: () => FlagService.tenant.getFlag(flagId, toValue(params))
      })
    },
    useUpdateImage: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: (flagData: CompanyUpdateFlagImageData) =>
          FlagService.tenant.updateImage(flagData),
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['flagsTenant'] })
          success(
            'Imagem da bandeira atualizada!',
            'A imagem da bandeira foi atualizada com sucesso.'
          )
        },
        onError: (err) => {
          error('Erro ao atualizar imagem da bandeira', err.message)
        }
      })
    },
    useUpdate: () => {
      const { success, error } = useWebjasperToast()
      const queryClient = useQueryClient()
      return useMutation({
        mutationFn: (flagData: CompanyUpdateFlagData) => FlagService.tenant.update(flagData),
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['flagsTenant'] })
          success('Bandeira atualizada!', 'O nome da bandeira foi atualizado com sucesso.')
        },
        onError: (err) => {
          error('Erro ao atualizar bandeira', err.message)
        }
      })
    }
  }
}
