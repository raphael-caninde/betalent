import { useQuery } from '@tanstack/react-query'
import { editorRepository } from '@/repository/editor-repository'
import { baseQueryOptions } from '@/shared/api/query-client'

export function useListAllFoldersQuery({ projectId }: { projectId: string }) {
  return useQuery({
    queryKey: ['list-all-folders', projectId],
    queryFn: () => editorRepository.listAllFolders({ projectId }),
    ...baseQueryOptions,
  })
}

export function useListAllAssetsQuery(payload: {
  page: string
  perPage: string
  projectId: string
  folderId?: string
  type?: string[]
  column?: string
  order?: string
  searchText?: string
}) {
  return useQuery({
    queryKey: ['list-all-assets', payload],
    queryFn: () => editorRepository.listAllAssets(payload),
    ...baseQueryOptions,
  })
}

export function useShowProjectAssetsQuery({ id }: { id: string }) {
  return useQuery({
    queryKey: ['show-project-assets', id],
    queryFn: () => editorRepository.showProjectAssets({ id }),
    ...baseQueryOptions,
  })
}

export function useShowFolderQuery(id: string) {
  return useQuery({
    queryKey: ['show-folder', id],
    queryFn: () => editorRepository.showFolder({ id }),
    ...baseQueryOptions,
  })
}
