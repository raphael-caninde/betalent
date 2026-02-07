'use client'
import { useRef, useCallback } from 'react'

export default function useResetScroll (id) {
  const intervalRef = useRef()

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
