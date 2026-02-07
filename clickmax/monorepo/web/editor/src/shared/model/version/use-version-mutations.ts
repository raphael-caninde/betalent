import { editorRepository } from '@/shared/api/editor-repository'

export function useVersionChangeMutation() {
  return editorRepository.useChangeContentVersion()
}
