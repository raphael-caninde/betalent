import { useEffect, useRef, useState } from 'react'

interface TooltipState {
  [key: number]: boolean
}

interface CopyToClipboardHook {
  openTooltip: TooltipState
  handleTooltipCopy: (itemId?: string, index?: number) => void
}

const useCopyToClipboard = (): CopyToClipboardHook => {
  const [openTooltip, setOpenTooltip] = useState<TooltipState>({})
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  const handleTooltipCopy = (itemId?: string, index = 0): void => {
    if (itemId) {
      void navigator.clipboard.writeText(itemId)

      setOpenTooltip((prevState) => ({
        ...prevState,
        [index]: true,
      }))

      timeoutRef.current = setTimeout(() => {
        setOpenTooltip((prevState) => ({
          ...prevState,
          [index]: false,
        }))
      }, 900)
    }
  }

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  return {
    openTooltip,
    handleTooltipCopy,
  }
}

export default useCopyToClipboard
