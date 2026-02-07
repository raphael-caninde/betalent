import { useEffect, useRef, useState } from 'react'

type TooltipState = Record<number, boolean>

export default function useCopyToClipboard() {
  const [openTooltip, setOpenTooltip] = useState<TooltipState>({})
  const timeoutRef = useRef<number>(0)

  const handleTooltipCopy = (itemId: string, index = 0): void => {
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
