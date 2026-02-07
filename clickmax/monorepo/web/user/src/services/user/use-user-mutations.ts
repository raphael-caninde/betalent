import type { UpdateUserBody } from '@clickmax/temis-sdk'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import StorageKeys from '@/constants/storage-keys'
import { temisRepository } from '@/repository/temis-repository'
import { baseQueryOptions } from '@/shared/api/query-client'
import { currentProjectActions } from '@/store/ducks/project'

export function useLoginMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['login'],
    mutationFn: temisRepository.login,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-profile'] })
    },
  })
}

export function useLogoutMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['logout'],
    mutationFn: () => temisRepository.logout(),
    onSuccess: () => {
      currentProjectActions.clearProject()
      void queryClient.invalidateQueries({ queryKey: ['get-profile'] })
    },
  })
}

export function useSendRedefinitionMutation() {
  return useMutation({
    mutationKey: ['send-redefinition'],
    mutationFn: temisRepository.sendRedefinitionPassword,
    ...baseQueryOptions,
    onSuccess: (_, { email }) => {
      sessionStorage.setItem(StorageKeys.RECOVERY_EMAIL, email)
    },
  })
}

export function useVerifyCodeMutation() {
  return useMutation({
    mutationKey: ['verify-code'],
    mutationFn: temisRepository.verifyCode,
    ...baseQueryOptions,
    onSuccess: (_, { email }) => {
      sessionStorage.setItem(StorageKeys.RECOVERY_EMAIL, email)
    },
  })
}

export function useResetPasswordMutation() {
  return useMutation({
    mutationKey: ['reset-password'],
    mutationFn: temisRepository.resetPassword,
    ...baseQueryOptions,
  })
}

export function useVerifyTokenMutation() {
  return useMutation({
    mutationKey: ['verify-token'],
    mutationFn: temisRepository.verifyToken,
    ...baseQueryOptions,
  })
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['update-profile'],
    mutationFn: (data: UpdateUserBody) => temisRepository.updateUser(data),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-profile'] })
    },
  })
}

export function useUpdatePasswordMutation() {
  return useMutation({
    mutationKey: ['update-password'],
    mutationFn: temisRepository.changePassword,
    ...baseQueryOptions,
  })
}

export function useChangeAvatarMutation() {
  return useMutation({
    mutationKey: ['change-avatar'],
    mutationFn: temisRepository.updateUserImage,
    ...baseQueryOptions,
  })
}
