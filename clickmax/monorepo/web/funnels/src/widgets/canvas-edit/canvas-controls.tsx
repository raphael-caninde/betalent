import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Controls, useReactFlow, useViewport } from 'reactflow'
import { tv } from 'tailwind-variants'
import { maxZoom, minZoom } from '@/entities/builder/lib/builder-constants'
import { useBuilder } from '@/entities/builder/model/builder-store'
import { MapIcon, ZoomIn, ZoomOut } from '@/shared/ui/icons'
import { Switch } from '@/shared/ui/switch'

const variants = tv({
  slots: {
    toolbar:
      '!fixed !left-[50%] flex !translate-x-[-50%] items-center gap-3 rounded-full border border-[#ffffff7a] bg-gradient-to-b from-[#FAFAFA] to-[#FFFFFF] px-4  !shadow-none',
    button: '!transform transition-opacity disabled:opacity-50',
    textButton:
      'font-inter text-xs font-normal leading-[18px] text-[#989EA4] disabled:text-[#DEE0E2]',
    divider: 'h-[30px] w-[1px] bg-[#0000000a]',
  },
  variants: {
    miniMapIsVisible: {
      true: {
        toolbar: '',
      },
      false: {
        toolbar: '',
      },
    },
  },
})

const styles = variants()

interface CanvasControlsProps {
  onViewportChange: () => void
}

export function CanvasControls({ onViewportChange }: CanvasControlsProps) {
  const {
    snapshot: { showMiniMap },
    actions: { toggleMinimap },
  } = useBuilder()
  const miniMapIsVisible = showMiniMap
  const viewport = useViewport()
  const { zoomIn, zoomOut, setViewport } = useReactFlow()
  const { t } = useTranslation()
  const translations = t('controls', { returnObjects: true })
  const [initialized, setInitialized] = useState(false)
  const initialViewportRef = useRef(viewport)
  const fixedZoom = +viewport.zoom.toFixed(2)
  useEffect(() => {
    if (!initialized && viewport.x >= 0) {
      initialViewportRef.current = viewport
      setInitialized(true)
    }
  }, [initialized, viewport])

  const controls = useMemo(() => {
    return [
      {
        component: (
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              className={styles.textButton({ className: styles.button() })}
              onClick={() => {
                setViewport({
                  x: initialViewportRef.current.x,
                  y: initialViewportRef.current.y,
                  zoom: initialViewportRef.current.zoom,
                })
                onViewportChange()
              }}
              disabled={
                fixedZoom === initialViewportRef.current.zoom &&
                viewport.x === initialViewportRef.current.x &&
                viewport.y === initialViewportRef.current.y
              }
            >
              {translations.reset}
            </button>

            <button
              type="button"
              className={styles.button()}
              onClick={() => zoomOut()}
              disabled={fixedZoom === minZoom}
            >
              <ZoomOut className="text-neutral-dark" />
            </button>

            <button
              className={styles.button()}
              type="button"
              onClick={() => zoomIn()}
              disabled={fixedZoom === maxZoom}
              data-initialized={`${initialized}`}
            >
              <ZoomIn className="text-neutral-dark" />
            </button>
          </div>
        ),
      },
      {
        component: (
          <div className="flex items-center justify-center gap-2">
            <MapIcon width={16} height={16} className="text-neutral-base" />

            <Switch
              checked={showMiniMap}
              onChange={toggleMinimap}
              size="small"
              className="cursor-pointer"
            />
          </div>
        ),
      },

      {
        component: (
          <button
            type="button"
            className={styles.textButton({ className: styles.button() })}
            onClick={() => {
              setViewport({
                x: initialViewportRef.current.x,
                y: initialViewportRef.current.y,
                zoom: maxZoom,
              })
              onViewportChange()
            }}
            disabled={fixedZoom === maxZoom}
          >
            {translations.fillScreen}
          </button>
        ),
      },
    ]
  }, [
    fixedZoom,
    viewport.x,
    viewport.y,
    translations.reset,
    translations.fillScreen,
    zoomIn,
    zoomOut,
    setViewport,
    initialized,
    showMiniMap,
  ])
  return (
    <Controls
      showFitView={false}
      showInteractive={false}
      showZoom={false}
      className={styles.toolbar({ miniMapIsVisible })}
    >
      {controls.map((control, index) => (
        <React.Fragment key={`control-${index}`}>
          {control.component}
          {index !== controls.length - 1 && <div className={styles.divider()} />}
        </React.Fragment>
      ))}
    </Controls>
  )
}
