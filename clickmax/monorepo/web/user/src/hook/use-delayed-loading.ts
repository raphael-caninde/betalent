import { useCallback, useEffect, useState } from 'react'

interface UseDelayedLoadingOptions {
  delay?: number
  onShow?: () => void
  onHide?: () => void
}

export function useDelayedLoading(isLoading: boolean, options: UseDelayedLoadingOptions = {}) {
  const { delay = 1500, onShow, onHide } = options
  const [showLoadingModal, setShowLoadingModal] = useState(false)

  const showModal = useCallback(() => {
    setShowLoadingModal(true)
    onShow?.()
  }, [onShow])

  const hideModal = useCallback(() => {
    setShowLoadingModal(false)
    onHide?.()
  }, [onHide])

  useEffect(() => {
    let timeoutId: number

    if (isLoading) {
      timeoutId = setTimeout(showModal, delay)
    } else {
      hideModal()
    }

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId)
      }
    }
  }, [isLoading, delay, showModal, hideModal])

  return showLoadingModal
}
