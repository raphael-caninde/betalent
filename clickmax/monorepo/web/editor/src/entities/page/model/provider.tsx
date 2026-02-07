import axios from 'axios'
import { createContext, useEffect, useRef } from 'react'
import { proxy, useSnapshot } from 'valtio'
import { devtools } from 'valtio/utils'
import { CdnRepositoryImpl } from '@/shared/api/cdn-repository'
import { PlatformHttpClient } from '@/shared/api/http-client'
import { getCurrentQueryParams } from '@/shared/lib/location-helpers'
import { assembleCacheKey } from '@/shared/lib/resolve-cache-keys'
import { toast } from '@/shared/lib/toast'
import { useStatusListener } from '@/shared/lib/use-status-listener'
import { PageRepositoryCacheKeys, PageRepositoryImpl } from '../api/repository'
import { PageServiceImpl } from './service'
import { PageActions, PageState } from './state'

const service = new PageServiceImpl({
  pageRepository: new PageRepositoryImpl({ httpClient: PlatformHttpClient }),
  cdnRepository: new CdnRepositoryImpl({ httpClient: axios }),
})

const initialState = new PageState()

const context = createContext({
  state: initialState,
  actions: new PageActions({ service, state: initialState }),
})

function PageProvider({ children }: JustChildren) {
  const proxyState = proxy(initialState)
  const state = useRef(proxyState).current
  const actions = new PageActions({ service, state })
  const snapshot = useSnapshot(state)
  const unsubscribe = devtools(proxyState, { name: 'PageState', enabled: true })

  useEffect(() => {
    const qs = getCurrentQueryParams()

    void actions.show({
      pageSlug: qs.get('pageSlug')!,
      projectSlug: qs.get('projectSlug')!,
    })

    void actions.list({
      pageSlug: qs.get('pageSlug')!,
      projectSlug: qs.get('projectSlug')!,
    })

    return unsubscribe
  }, [])

  useStatusListener(snapshot.show, state.show, {
    async onInvalidate(_snapshot) {
      await PlatformHttpClient.storage.removeByGroup(
        assembleCacheKey(PageRepositoryCacheKeys.BASE_NAME, PageRepositoryCacheKeys.show),
      )

      if (_snapshot.params) {
        void actions.show(_snapshot.params)
      }
    },
  })

  useStatusListener(snapshot.update, state.update, {
    onSuccess() {
      toast({
        title: 'Configurações atualizadas',
        description: 'As configurações da sua página foram atualizadas com sucesso!',
      })
    },

    onError() {
      toast({
        title: 'Oops!',
        description: 'Ocorreu um erro ao salvar as configurações da página',
        type: 'error',
      })
    },
  })

  return <context.Provider value={{ state, actions }}>{children}</context.Provider>
}

export { PageProvider, context as PageContext }
