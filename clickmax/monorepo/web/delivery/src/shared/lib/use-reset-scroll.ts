/* eslint-disable react-hooks/exhaustive-deps */
import { useCallback, useRef } from 'react'

export default function useResetScroll(id: string) {
  const intervalRef = useRef<NodeJS.Timeout | undefined>()

  const resetScroll = useCallback(() => {
    const content = document.getElementById(id)

    if (!content) {
      clearInterval(intervalRef.current)
      intervalRef.current = setInterval(() => resetScroll(), 100)

      return
    }

    clearInterval(intervalRef.current)
    content.scrollTo(0, 0)
  }, [])

  return resetScroll
}
