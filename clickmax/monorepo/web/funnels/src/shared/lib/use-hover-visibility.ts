import { useEffect, useState } from 'react'

interface UseHoverVisibilityOptions {
  delay?: number
}

export function useHoverVisibility({ delay = 500 }: UseHoverVisibilityOptions = {}) {
  const [isVisible, setIsVisible] = useState(false)
  const [hoverTimeout, setHoverTimeout] = useState<NodeJS.Timeout | null>(null)

  const handleMouseEnter = () => {
    if (hoverTimeout) {
      clearTimeout(hoverTimeout)
      setHoverTimeout(null)
    }
    setIsVisible(true)
  }

  const handleMouseLeave = () => {
    const timeout = setTimeout(() => {
      setIsVisible(false)
    }, delay)
    setHoverTimeout(timeout)
  }

  useEffect(() => {
    return () => {
      if (hoverTimeout) {
        clearTimeout(hoverTimeout)
      }
    }
  }, [hoverTimeout])

  return {
    isVisible,
    handleMouseEnter,
    handleMouseLeave,
  }
}
