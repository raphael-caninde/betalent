import type { JSX, ReactNode } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { cn } from '../cn'
import { AlertBar } from './alert-bar'

export interface TopBarProps {
  bannerType: 'error' | 'alert'
  message?: string
  link?: ReactNode
  visibleBar?: boolean
  loading?: number
  paddingBeforeScrolling?: string
}

export function TopBar({
  bannerType,
  message,
  link,
  loading = 100,
  visibleBar = true,
  paddingBeforeScrolling = 'px-4',
}: TopBarProps): JSX.Element {
  const [visibleTopbar, setVisibleTopBar] = useState(visibleBar)
  const [padding, setPadding] = useState(paddingBeforeScrolling)
  const [width, setWidth] = useState('w-full')
  const [height, setHeight] = useState('auto')

  const elementFatherRef = useRef<HTMLDivElement>(null)
  const alertRef = useRef<HTMLDivElement>(null)

  const handleScroll = useCallback(() => {
    const minScroll = 30
    const minTopBarHeight = '8px'
    const isTop = window.scrollY < minScroll

    /* istanbul ignore if -- @preserve */
    if (elementFatherRef.current) {
      setWidth(`${elementFatherRef.current.offsetWidth}px`)
    }
    if (!visibleTopbar && alertRef.current) {
      setHeight(`${alertRef.current.offsetHeight}px`)
    } else {
      setHeight(minTopBarHeight)
    }
    if (!isTop) {
      setPadding('')
    } else {
      setPadding(paddingBeforeScrolling)
    }
  }, [visibleTopbar, paddingBeforeScrolling])

  useEffect(() => {
    /* istanbul ignore if -- @preserve */
    if (typeof window !== 'undefined') {
      handleScroll()
      window.addEventListener('scroll', handleScroll)
    }
    return () => {
      /* istanbul ignore if -- @preserve */
      if (typeof window !== 'undefined') {
        window.removeEventListener('scroll', handleScroll)
      }
    }
  }, [handleScroll])

  return (
    <div
      className="relative w-full"
      data-cm-component="root-top-bar"
      ref={elementFatherRef}
      style={{ height }}
    >
      {visibleTopbar ? (
        <div
          className={cn('fixed top-0 transition-all duration-500', `${padding}`)}
          style={{ width }}
        >
          <div
            className={cn('cm-top-bar')}
            data-cm-component="top-bar"
            style={{ width: `${loading}%` }}
          />
        </div>
      ) : (
        <AlertBar
          ref={alertRef}
          colorScheme={bannerType}
          message={message}
          link={link}
          width={width}
          onClick={() => {
            setVisibleTopBar(!visibleTopbar)
          }}
        />
      )}
    </div>
  )
}
