import type {
  CreateOrUpdateConfigBody,
  CreateProjectAffiliationBody,
  GetProjectAffiliationsBody,
  GetProjectAffiliationsParams,
  HandleConfigActivationBody,
  MultipleUpdateCommissionBodyItem,
  SaveThumbnailUrlBody,
  UpdateApprovalStatusBody,
  UploadConfigThumbnailBody,
} from '@clickmax/affiliates-sdk'
import { useMutation } from '@tanstack/react-query'
import { affiliatesRepository } from '@/repository/affiliates-repository'
import { baseQueryOptions, queryClient } from '@/shared/api/query-client'

export function useMarketplaceProjectCardsMutation() {
  return useMutation({
    mutationKey: ['marketplace-projects-cards'],
    mutationFn: affiliatesRepository.getMarketplaceProjectCards,
    ...baseQueryOptions,
  })
}

export function useCreateProjectAffiliationMutation() {
  return useMutation({
    mutationKey: ['create-project-affiliation'],
    mutationFn: (payload: CreateProjectAffiliationBody) =>
      affiliatesRepository.createProjectAffiliation(payload),
    ...baseQueryOptions,
  })
}

export function useProjectAffiliationsMutation() {
  return useMutation({
    mutationKey: ['project-affiliations'],
    mutationFn: (
      getProjectAffiliationsBody: GetProjectAffiliationsBody,
      params?: GetProjectAffiliationsParams,
    ) => affiliatesRepository.getProjectAffiliations(getProjectAffiliationsBody, params),
    ...baseQueryOptions,
  })
}

export function useMultipleUpdateCommissionMutation() {
  return useMutation({
    mutationKey: ['multiple-update-commission'],
    mutationFn: (multipleUpdateCommissionBodyItem: MultipleUpdateCommissionBodyItem[]) =>
      affiliatesRepository.multipleUpdateCommission(multipleUpdateCommissionBodyItem),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['project-affiliations'] })
    },
  })
}

export function useUpdateApprovalStatusMutation() {
  return useMutation({
    mutationKey: ['update-approval-affiliation'],
    mutationFn: (updateApprovalStatusBody: UpdateApprovalStatusBody) =>
      affiliatesRepository.updateApprovalStatus(updateApprovalStatusBody),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['pedding-requests'],
      })
    },
  })
}

export function useHandleConfigActivationMutation() {
  return useMutation({
    mutationKey: ['handle-config-activation'],
    mutationFn: (handleConfigActivationBody: HandleConfigActivationBody) =>
      affiliatesRepository.handleConfigActivation(handleConfigActivationBody),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['get-config'],
      })
    },
  })
}

export function useUploadConfigThumbnailMutation() {
  return useMutation({
    mutationKey: ['handle-config-activation'],
    mutationFn: ({ id, file }: { id: string; file: UploadConfigThumbnailBody }) =>
      affiliatesRepository.uploadConfigThumbnail(id, file),
    ...baseQueryOptions,
  })
}

export function useCreateOrUpdateConfigMutation() {
  return useMutation({
    mutationKey: ['handle-config-activation'],
    mutationFn: (createOrUpdateConfigBody: CreateOrUpdateConfigBody) =>
      affiliatesRepository.createOrUpdateConfig(createOrUpdateConfigBody),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['get-config'],
      })
    },
  })
}

export function useSaveThumbnailUrlMutation() {
  return useMutation({
    mutationKey: ['handle-config-activation'],
    mutationFn: ({
      id,
      saveThumbnailUrlBody,
    }: {
      id: string
      saveThumbnailUrlBody: SaveThumbnailUrlBody
    }) => affiliatesRepository.saveThumbnailUrl(id, saveThumbnailUrlBody),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['get-config'],
      })
    },
  })
}
