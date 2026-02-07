import { useCallback, useRef } from 'react'
import { clearableDelay, Delay } from '@/shared/lib/delay'

type Callback = () => void
type Awaitable = () => Promise<void>

export function useDebounce(timeout: number) {
  const cancelHandle = useRef<Callback>()

  return useCallback(
    (callback: Callback | Awaitable) => {
      cancelHandle.current?.()

      cancelHandle.current = clearableDelay(callback, timeout)

      return cancelHandle.current
    },
    [timeout],
  )
}

export { Delay }
