import { useMutation } from '@tanstack/react-query'
import { pagesRepository } from '@/repository/pages-repository'
import { baseQueryOptions, queryClient } from '@/shared/api/query-client'
import type { CreatePageRequest } from './pages-contract'

export const useDuplicatePageMutation = () => {
  return useMutation({
    mutationFn: pagesRepository.duplicate,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-list-pages'] })
      void queryClient.invalidateQueries({
        queryKey: ['show-analytics'],
      })
    },
  })
}

export const useDeletePageMutation = () => {
  return useMutation({
    mutationFn: pagesRepository.delete,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['get-list-pages'],
      })
      void queryClient.invalidateQueries({
        queryKey: ['show-analytics'],
      })
    },
  })
}

export const useCreatePageMutation = () => {
  return useMutation({
    mutationFn: ({ projectSlug, ...payload }: CreatePageRequest) =>
      pagesRepository.create({ projectSlug, ...payload }),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-list-pages'] })
      void queryClient.invalidateQueries({
        queryKey: ['show-analytics'],
      })
    },
  })
}

export const useEditPageMutation = () => {
  return useMutation({
    mutationFn: pagesRepository.edit,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-list-pages'] })
    },
  })
}

export const useChangePageThumbnailMutation = () => {
  return useMutation({
    mutationFn: pagesRepository.thumbnail,
    ...baseQueryOptions,
  })
}

export const useChangeFaviconSignedUrlMutation = () => {
  return useMutation({
    mutationFn: pagesRepository.getChangeFaviconSignedUrl,
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['show-page'] })
    },
  })
}

export const useChangePagePackImagelMutation = () => {
  return useMutation({
    mutationFn: pagesRepository.packImage,
    ...baseQueryOptions,
  })
}

export const useDeleteFaviconMutation = () => {
  return useMutation({
    mutationFn: pagesRepository.deleteFavicon,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['show-page'] })
    },
    ...baseQueryOptions,
  })
}

export const changeSeoImageMutation = () => {
  return useMutation({
    mutationFn: pagesRepository.getSeoImageUrl,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['show-page'] })
    },
    ...baseQueryOptions,
  })
}
