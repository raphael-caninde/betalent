import { createContext, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { proxy, useSnapshot } from 'valtio'
import { EditorHttpClient } from '@/shared/api/http-client'
import { assembleCacheKey } from '@/shared/lib/resolve-cache-keys'
import { toast } from '@/shared/lib/toast'
import { useStatusListener } from '@/shared/lib/use-status-listener'
import { AssetFolderRepositoryCacheKeys, AssetFolderRepositoryImpl } from '../api/repository'
import { AssetFolderServiceImpl } from './service'
import { AssetFolderActions, AssetFolderState } from './state'

const service = new AssetFolderServiceImpl({
  repository: new AssetFolderRepositoryImpl(),
})

const initialState = new AssetFolderState()

const context = createContext({
  state: initialState,
  actions: new AssetFolderActions({ state: initialState, service }),
})

function AssetFolderProvider({ children }: JustChildren) {
  const state = useRef(proxy(initialState)).current
  const actions = new AssetFolderActions({ state, service })
  const snapshot = useSnapshot(state)

  const { t } = useTranslation()

  const successTranslations = t('models.folders.success', {
    returnObjects: true,
  })

  useEffect(() => {
    void actions.list()
  }, [])

  useStatusListener(snapshot.list, state.list, {
    async onInvalidate() {
      await EditorHttpClient.storage.removeByGroup(
        assembleCacheKey(
          AssetFolderRepositoryCacheKeys.BASE_NAME,
          AssetFolderRepositoryCacheKeys.list,
        ),
      )

      void actions.list()
    },
  })

  useStatusListener(snapshot.create, state.create, {
    onSuccess() {
      state.list.shouldInvalidate = true
      toast({
        title: successTranslations.uploaded,
      })
    },
  })

  useStatusListener(snapshot.update, state.update, {
    onSuccess() {
      toast({
        title: successTranslations.updated,
      })
    },
  })

  useStatusListener(snapshot.delete, state.delete, {
    onSuccess() {
      toast({
        title: successTranslations.deleted,
      })
    },
  })

  return <context.Provider value={{ state, actions }}>{children}</context.Provider>
}

export { AssetFolderProvider, context as AssetFolderContext }
