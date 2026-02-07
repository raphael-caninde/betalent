import { useEffect, useRef } from 'react'
import type { StatusController } from '../model/status-controller'
import { AppError } from './app-error'

interface ListenerSetup<Snapshot, Controller> {
  // run whenever it is loading
  onLoadingChange?: (loading: boolean) => void
  // run whenever it has success
  onSuccess?: (snapshot: Snapshot, controller: Controller) => void
  // run whenever it has error
  onError?: (error: string | null) => void
  // run whenever it is refetching data
  onInvalidate?: (snapshot: Snapshot, controller: Controller) => void
}

/*
estava rolando um problema com o hot reload, basicamente os componentes que usam o 
status listener chamavam ele antes do listener ter o dispose, ai caia no if que valida se
o listener já está inicializado, gerando uma exception.

para resolver isso, basta essa flag, que reseta sempre que há hot reload
*/
let hmr = true

export function useStatusListener<
  Snapshot extends StatusController,
  Controller extends StatusController,
>(snapshot: Snapshot, controller: Controller, setup?: ListenerSetup<Snapshot, Controller>) {
  hmr = false

  const firstRenderRef = useRef(true)

  if (hmr && snapshot.__listenerIsInitialized && firstRenderRef.current) {
    throw new AppError({
      id: 'Duplicate Listener',
      message: `${
        Object.getPrototypeOf(controller).constructor.name as string
      } Listener already was registered in this context`,
    })
  }

  firstRenderRef.current = false

  controller.__listenerIsInitialized = true

  const _setup = setup || {}

  const { onLoadingChange, onSuccess, onError, onInvalidate } = _setup

  useEffect(() => {
    onLoadingChange?.(snapshot.isLoading)
  }, [snapshot.isLoading])

  useEffect(() => {
    if (snapshot.isSuccess) {
      onSuccess?.(snapshot, controller)
    }
  }, [snapshot.isSuccess])

  useEffect(() => {
    if (snapshot.isError) {
      onError?.(snapshot.error)
    }
  }, [snapshot.isSuccess])

  useEffect(() => {
    if (snapshot.shouldInvalidate) {
      onInvalidate?.(snapshot, controller)
      controller.shouldInvalidate = false
    }
  }, [snapshot.shouldInvalidate])

  // dispose
  useEffect(() => {
    return () => {
      controller.__listenerIsInitialized = false
    }
  }, [controller])
}
