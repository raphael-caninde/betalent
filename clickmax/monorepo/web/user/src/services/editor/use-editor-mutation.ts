import { useMutation } from '@tanstack/react-query'
import { editorRepository } from '@/repository/editor-repository'
import { baseQueryOptions, queryClient } from '@/shared/api/query-client'

export function useEditFolderMutation() {
  return useMutation({
    mutationKey: ['edit-folder'],
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      editorRepository.editFolder({ id, name }),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['list-all-folders'],
      })
      void queryClient.invalidateQueries({
        queryKey: ['show-folder'],
      })
    },
  })
}

export function useDeleteFolderMutation() {
  return useMutation({
    mutationKey: ['delete-folder'],
    mutationFn: ({ id }: { id: string }) => editorRepository.deleteFolder({ id }),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['list-all-folders'],
      })
    },
  })
}

export function useCreateFolderMutation() {
  return useMutation({
    mutationKey: ['create-folder'],
    mutationFn: ({ projectId, name }: { projectId: string; name: string }) =>
      editorRepository.createFolder({ projectId, name }),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['list-all-folders'],
      })
    },
  })
}

export function useUploadAssetMutation() {
  return useMutation({
    mutationKey: ['upload-asset'],
    mutationFn: (mimetype: string) => editorRepository.uploadAsset(mimetype),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['list-all-assets'],
      })
    },
  })
}

export function useCreateUploadAssetMutation() {
  return useMutation({
    mutationKey: ['create-asset'],
    mutationFn: (payload: {
      path: string
      name: string
      type: string
      alt: string
      folderId: string
      projectId: string
    }) => editorRepository.createUploadAsset(payload),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['list-all-assets'],
      })
    },
  })
}

export function useDeleteAssetMutation() {
  return useMutation({
    mutationKey: ['delete-asset'],
    mutationFn: ({ id }: { id: string }) => editorRepository.deleteAsset({ id }),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['list-all-assets'],
      })
    },
  })
}

export function useEditAssetMutation() {
  return useMutation({
    mutationKey: ['edit-asset'],
    mutationFn: ({
      id,
      payload,
    }: {
      id: string
      payload: {
        alt?: string
        folderId?: string
        name?: string
      }
    }) => editorRepository.editAsset({ id, payload }),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['list-all-assets'],
      })
    },
  })
}
