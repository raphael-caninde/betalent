import { useEditor } from '@grapesjs/react'
import { forwardRef } from 'react'
import type { EditorCanvasSpotPlacerPosition } from '@/entities/editor/lib/use-placer-update'
import { cn } from '@/shared/lib/classnames'

interface EditorCanvasSpotPlacerProps extends React.HTMLProps<HTMLDivElement> {
  position?: EditorCanvasSpotPlacerPosition
  out?: boolean
}

export const EditorCanvasSpotPlacer = forwardRef<HTMLDivElement, EditorCanvasSpotPlacerProps>(
  ({ children, className, position, out, ...rest }, ref) => {
    const { Canvas } = useEditor()
    const clsUnscale = Canvas.getCanvasView()?.clsUnscale || ''
    const classNamesToAdd: string[] = []
    const style: React.CSSProperties = {}

    switch (position) {
      case 'top-left':
        classNamesToAdd.push('top-[-1px]', 'left-[-1px]')
        style.transformOrigin = 'top left'

        if (out) {
          style.translate = '0 -100%'
          style.transformOrigin = 'bottom left'
        }

        break
      case 'top-center':
        classNamesToAdd.push('top-[-1px]')
        style.left = '50%'
        style.translate = '-50% 0'
        style.transformOrigin = 'top center'

        if (out) {
          style.translate = '-50% -100%'
          style.transformOrigin = 'bottom center'
        }

        break
      case 'top-right':
        classNamesToAdd.push('top-[-1px]', 'right-[-1px]')
        style.transformOrigin = 'top right'

        if (out) {
          style.translate = '0 -100%'
          style.transformOrigin = 'bottom right'
        }

        break
      case 'center-left':
        classNamesToAdd.push('left-[-1px]')
        style.top = '50%'
        style.translate = '0 -50%'
        style.transformOrigin = 'center left'

        if (out) {
          style.translate = '-100% -50%'
          style.transformOrigin = 'center right'
        }

        break
      case 'center-center':
        style.top = '50%'
        style.left = '50%'
        style.translate = '-50% -50%'
        style.transformOrigin = 'center'

        break
      case 'center-right':
        classNamesToAdd.push('right-[-1px]')
        style.top = '50%'
        style.translate = '0 -50%'
        style.transformOrigin = 'center right'

        if (out) {
          style.translate = '100% -50%'
          style.transformOrigin = 'center left'
        }

        break
      case 'bottom-left':
        classNamesToAdd.push('left-[-1px]', 'bottom-[-1px]')
        style.transformOrigin = 'bottom left'

        if (out) {
          style.translate = '0 100%'
          style.transformOrigin = 'top left'
        }

        break
      case 'bottom-center':
        classNamesToAdd.push('bottom-[-1px]')
        style.left = '50%'
        style.translate = '-50% 0'
        style.transformOrigin = 'bottom center'

        if (out) {
          style.translate = '-50% 100%'
          style.transformOrigin = 'top center'
        }

        break
      case 'bottom-right':
        classNamesToAdd.push('right-[-1px]', 'bottom-[-1px]')
        style.transformOrigin = 'bottom right'

        if (out) {
          style.translate = '0 100%'
          style.transformOrigin = 'top right'
        }

        break
    }

    const completeStyles = {
      ...style,
      ...rest.style,
    }

    return (
      <div
        {...rest}
        className={cn('absolute flex', clsUnscale, className, classNamesToAdd)}
        style={completeStyles}
        ref={ref}
      >
        {children}
      </div>
    )
  },
)

EditorCanvasSpotPlacer.displayName = 'EditorCanvasSpotPlacer'
