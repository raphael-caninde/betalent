'use client'

import { useEffect, useRef, useState } from 'react'

export default function useCopyToClipboard () {
  const [openTooltip, setOpenTooltip] = useState({})
  const timeoutRef = useRef(null)

  const handleTooltipCopy = (itemId, index = 0) => {
    navigator.clipboard.writeText(itemId)

    setOpenTooltip(prevState => ({
      ...prevState,
      [index]: true,
    }))

    timeoutRef.current = setTimeout(() => {
      setOpenTooltip(prevState => ({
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
