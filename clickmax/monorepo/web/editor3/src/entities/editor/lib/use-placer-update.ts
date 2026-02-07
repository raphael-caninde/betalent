import type { BoxRect } from 'grapesjs'
import type { RefObject } from 'react'
import { useLayoutEffect, useState } from 'react'
export type EditorCanvasSpotPlacerPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'center-left'
  | 'center-center'
  | 'center-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'

export function usePlacerUpdate(
  placerRef: RefObject<HTMLElement>,
  options: {
    initialPosition?: EditorCanvasSpotPlacerPosition
    boxRectScreen: BoxRect
    clientHeight: number
  },
) {
  const { boxRectScreen, clientHeight, initialPosition = 'top-right' } = options

  const [position, setPosition] = useState<EditorCanvasSpotPlacerPosition>(initialPosition)

  const [yPosInitial, xPosInitial] = initialPosition.split('-')
  const yPosInverted = yPosInitial === 'top' ? 'bottom' : 'top'
  const xPosInverted = xPosInitial === 'right' ? 'left' : 'right'

  useLayoutEffect(() => {
    const element = placerRef.current

    if (element) {
      const { offsetWidth, offsetHeight } = element
      const yDelta = boxRectScreen.y - offsetHeight
      const xDelta = boxRectScreen.x + boxRectScreen.width - offsetWidth
      const elementIsBigger = boxRectScreen.height + offsetHeight > clientHeight
      const yDeltaIsNegative = yDelta < 0
      const toolbarY = yDeltaIsNegative && !elementIsBigger ? yPosInverted : yPosInitial
      const toolbarX = xDelta < 0 ? xPosInverted : xPosInitial

      setPosition(`${toolbarY}-${toolbarX}` as EditorCanvasSpotPlacerPosition)

      // Adjust top for big elements
      if (elementIsBigger) {
        const boxScreenBottom = boxRectScreen.y + boxRectScreen.height
        const top = boxScreenBottom < 0 ? yDelta - boxScreenBottom : yDelta

        element.style.top = yDeltaIsNegative ? `${Number.parseInt(`${-top}`, 10)}px` : ''
      } else {
        element.style.top = ''
      }
    }
  }, [placerRef.current, boxRectScreen])

  return { position }
}
