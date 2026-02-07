import axios from 'axios'
import { createContext, useRef } from 'react'
import { proxy, useSnapshot } from 'valtio'
import { CdnRepositoryImpl } from '@/shared/api/cdn-repository'
import { EditorHttpClient } from '@/shared/api/http-client'
import { toast } from '@/shared/lib/toast'
import { useStatusListener } from '@/shared/lib/use-status-listener'
import { AssetRepositoryImpl } from '../api/repository'
import { AssetServiceImpl } from './service'
import { AssetActions, AssetState } from './state'

const service = new AssetServiceImpl({
  cdnRepository: new CdnRepositoryImpl({ httpClient: axios }),
  assetRepository: new AssetRepositoryImpl({ httpClient: EditorHttpClient }),
})

const initialState = new AssetState()

const context = createContext({
  state: initialState,
  actions: new AssetActions({ state: initialState, service }),
})

function AssetProvider({ children }: JustChildren) {
  const state = useRef(proxy(initialState)).current
  const actions = new AssetActions({ service, state })
  const snapshot = useSnapshot(state)

  useStatusListener(snapshot.update, state.update, {
    onSuccess() {
      toast({
        title: 'Arquivo atualizado',
        description: 'O seu arquivo foi atualizado com sucesso',
      })
    },

    onError() {
      toast({
        type: 'error',
        title: 'Oops!',
        description: 'Ocorreu um erro ao atualizar o seu arquivo.',
      })
    },
  })

  useStatusListener(snapshot.delete, state.delete, {
    onSuccess() {
      toast({
        title: 'Arquivo apagado',
        description: 'O seu arquivo foi apagado com sucesso',
      })
    },

    onError() {
      toast({
        type: 'error',
        title: 'Oops!',
        description: 'Ocorreu um erro ao apagar o seu arquivo.',
      })
    },
  })

  return <context.Provider value={{ state, actions }}>{children}</context.Provider>
}

export { AssetProvider, context as AssetContext }
