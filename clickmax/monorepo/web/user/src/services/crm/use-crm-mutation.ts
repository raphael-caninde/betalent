import type {
  ApplyTagsToLeadBody,
  EditListBody,
  ExportLeadsCsvParams,
  RemoveTagFromLeadsBody,
} from '@clickmax/crm-sdk'
import { useMutation } from '@tanstack/react-query'
import axios, { type AxiosProgressEvent } from 'axios'
import { crmRepository } from '@/repository/crm-repository'
import { leadsRepository } from '@/repository/leads-repository'
import { baseQueryOptions, queryClient } from '@/shared/api/query-client'
import { leadsFiltersActions } from '@/store/ducks/leads-filters'

export function useListLeadsMutation() {
  return useMutation({
    mutationKey: ['list-leads'],
    mutationFn: crmRepository.listLeads,
    ...baseQueryOptions,
  })
}

export function useListLeadsWithKanbanGroupedByTagsMutation() {
  return useMutation({
    mutationKey: ['list-leads-with-kanban-grouped-by-tags'],
    mutationFn: crmRepository.listLeadsWithKanbanGroupedByTags,
    ...baseQueryOptions,
  })
}

export function useCreateKanbanSettingsMutation() {
  return useMutation({
    mutationKey: ['create-kanban-settings'],
    mutationFn: crmRepository.createKanbanSettings,
    ...baseQueryOptions,
  })
}

export function useCreateLeadsMutation() {
  return useMutation({
    mutationKey: ['create-lead'],
    mutationFn: crmRepository.createLeadManual,
    ...baseQueryOptions,
    onSuccess: () => {
      void leadsFiltersActions.refetch(true)
      void queryClient.invalidateQueries({ queryKey: ['list-leads'] })
    },
  })
}

export function useImportLeadsMutation() {
  return useMutation({
    mutationKey: ['import-leads'],
    mutationFn: leadsRepository.importLeads,
    ...baseQueryOptions,
    onSuccess: () => {
      void leadsFiltersActions.refetch(true)
      void queryClient.invalidateQueries({ queryKey: ['list-leads'] })
    },
  })
}

export function useExportLeadsMutation() {
  return useMutation({
    mutationKey: ['export-leads-csv'],
    mutationFn: async (params?: ExportLeadsCsvParams) => {
      const response = await crmRepository.mutator<Blob>({
        url: '/leads/csv',
        method: 'GET',
        params,
        responseType: 'blob',
      })

      const url = window.URL.createObjectURL(new Blob([response]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'leads.csv')
      document.body.appendChild(link)
      link.click()
      link.remove()
    },
    ...baseQueryOptions,
  })
}

export function useCreatetagMutation() {
  return useMutation({
    mutationKey: ['create-tag'],
    mutationFn: crmRepository.createTag,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['list-tags'] })
      void leadsFiltersActions.refetch(true)
    },
  })
}

export function useSetTagsOnKanbanSettingsMutation() {
  return useMutation({
    mutationKey: ['set-tags-on-kanban-settings'],
    mutationFn: crmRepository.setTagsOnKanbanSettings,
    ...baseQueryOptions,
  })
}

export function useListLeadActivitiesByLeadIdMutation() {
  return useMutation({
    mutationKey: ['list-lead-activities-by-lead-id'],
    mutationFn: crmRepository.listLeadActivitiesByLeadId,
    ...baseQueryOptions,
  })
}

export function useGetLeadByIdMutation() {
  return useMutation({
    mutationKey: ['get-lead-by-id'],
    mutationFn: crmRepository.getLeadById,
    ...baseQueryOptions,
  })
}

export function useApplyMassTagsToLeadsMutation() {
  return useMutation({
    mutationKey: ['apply-mass-tags-to-leads'],
    mutationFn: crmRepository.batchApplyTagsToLeads,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['list-tags'] })
      void queryClient.invalidateQueries({ queryKey: ['list-leads'] })
      void queryClient.invalidateQueries({ queryKey: ['get-lead-by-id'] })
      void queryClient.invalidateQueries({ queryKey: ['list-lead-activities-by-lead-id'] })
    },
  })
}

export function useGetListsMutation() {
  return useMutation({
    mutationKey: ['get-lists'],
    mutationFn: crmRepository.getLists,
    ...baseQueryOptions,
  })
}

export function useGetListAutocompletesMutation() {
  return useMutation({
    mutationKey: ['get-list-autocompletes'],
    mutationFn: crmRepository.getListAutocompletes,
    ...baseQueryOptions,
  })
}

export function useCreateListMutation() {
  return useMutation({
    mutationKey: ['create-list'],
    mutationFn: crmRepository.createList,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['list-lists'] })
    },
  })
}

export function useCreateListByMessageAndMetricMutation() {
  return useMutation({
    mutationKey: ['create-list-by-message-and-metric'],
    mutationFn: crmRepository.createListByMessageAndMetric,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['list-lists'] })
    },
  })
}

export function useBatchAddLeadsToListsMutation() {
  return useMutation({
    mutationKey: ['batch-add-leads-to-lists'],
    mutationFn: crmRepository.batchAddLeadsToLists,
    ...baseQueryOptions,
  })
}

export function useApplyTagsToLeadMutation() {
  return useMutation({
    mutationKey: ['apply-tags-to-lead'],
    mutationFn: ({
      leadId,
      applyTagsToLeadBody,
    }: {
      leadId: string
      applyTagsToLeadBody: ApplyTagsToLeadBody
    }) => crmRepository.applyTagsToLead(leadId, applyTagsToLeadBody),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-lead-by-id'] })
      void queryClient.invalidateQueries({ queryKey: ['list-lists'] })
    },
  })
}

export function useRemoveTagFromLeadsMutation() {
  return useMutation({
    mutationKey: ['remove-tag-from-leads'],
    mutationFn: ({
      tagId,
      removeTagFromLeadsBody,
    }: {
      tagId: string
      removeTagFromLeadsBody: RemoveTagFromLeadsBody
    }) => crmRepository.removeTagFromLeads(tagId, removeTagFromLeadsBody),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-lead-by-id'] })
    },
  })
}

export function useEditListMutation() {
  return useMutation({
    mutationKey: ['edit-list'],
    mutationFn: ({ listId, editListBody }: { listId: string; editListBody: EditListBody }) =>
      crmRepository.editList(listId, editListBody),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['list-lists'] })
      void queryClient.invalidateQueries({ queryKey: ['list-by-id'] })
      void queryClient.invalidateQueries({ queryKey: ['get-lead-by-id'] })
      void queryClient.invalidateQueries({ queryKey: ['list-lead-activities-by-lead-id'] })
    },
  })
}

export function useDeleteTagMutation() {
  return useMutation({
    mutationKey: ['delete-tag'],
    mutationFn: crmRepository.deleteTag,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['list-tags'] })
      void leadsFiltersActions.refetch(true)
    },
  })
}

export function useDuplicateTagMutation() {
  return useMutation({
    mutationKey: ['duplicate-tag'],
    mutationFn: crmRepository.cloneTag,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['list-tags'] })
      void leadsFiltersActions.refetch(true)
    },
  })
}

export function useDeleteListMutation() {
  return useMutation({
    mutationKey: ['delete-lists'],
    mutationFn: crmRepository.deleteListById,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['list-lists'] })
      void leadsFiltersActions.refetch(true)
    },
  })
}

export function useDuplicateListMutation() {
  return useMutation({
    mutationKey: ['duplicate-list'],
    mutationFn: crmRepository.cloneList,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['list-lists'] })
      void leadsFiltersActions.refetch(true)
    },
  })
}

export function useUpdateLeadManualMutation() {
  return useMutation({
    mutationKey: ['update-lead-manual'],
    mutationFn: crmRepository.updateLeadManual,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-lead-by-id'] })
      void queryClient.invalidateQueries({ queryKey: ['list-lists'] })
    },
  })
}

export interface UploadMutationProps {
  file: File
  progressCallBack?: (progressEvent: AxiosProgressEvent) => void
}

export function useUploadFileMutation() {
  return useMutation({
    mutationFn: async ({ file, progressCallBack }: UploadMutationProps) => {
      const signedUrlData = await crmRepository.generateCrmUploadUrl({
        mimetype: file.type,
      })

      const response = await axios.put(signedUrlData.urlToUpload, file, {
        headers: {
          'Content-Type': file.type,
        },
        onUploadProgress: (progressEvent) => {
          progressCallBack?.(progressEvent)
        },
      })

      const fileInfo = {
        url: signedUrlData.url,
        size: file.size,
        type: file.type,
        name: file.name,
      }

      if (response.status === 200) {
        return fileInfo
      }

      throw new Error('File upload failed')
    },
    mutationKey: ['upload-file'],
  })
}
