import type { Editor } from '@tiptap/react'
import { forwardRef, useCallback } from 'react'
import { cn } from '../cn'
import { useEditorTextContext } from '../editor-context'
import { getEditorColorAction } from './editor-actions'

export interface TextEditorControlProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean
  isActive?: Editor['isActive']
  interactive?: boolean
  children: React.ReactNode
  isDisabled?: (editor: Editor) => boolean
  onClick?: () => void
  isActiveClassName?: string
  className?: string
  name?: string
  color?: string
  applyColor?: boolean
}

export const ColorEditorControl = forwardRef<HTMLButtonElement, TextEditorControlProps>(
  (props, ref) => {
    const {
      className,
      style,
      interactive = true,
      isActiveClassName,
      disabled,
      name,
      children,
      onClick,
      color,
      applyColor = true,
      ...restProps
    } = props

    const { editor } = useEditorTextContext()

    const currentColor = (editor?.getAttributes('textStyle').color as string) || null

    const active = currentColor === color

    const handleAction = useCallback(() => {
      const type = applyColor && color ? 'setColor' : 'unsetColor'

      if (editor) {
        if (type === 'setColor') {
          const action = getEditorColorAction(editor, type, color)
          action()
          return
        }
        const action = getEditorColorAction(editor, type)
        action()
      }
    }, [editor, applyColor])

    return (
      <button
        type="button"
        onClick={() => {
          if (editor) {
            handleAction()
          }
          if (onClick) {
            onClick()
          }
        }}
        disabled={Boolean(!editor)}
        tabIndex={interactive ? 0 : -1}
        aria-label={name || '_color'}
        title={name || '_color'}
        data-interactive={interactive || undefined}
        data-disabled={disabled || undefined}
        data-active={active || undefined}
        aria-pressed={(active && interactive) || undefined}
        aria-hidden={!interactive || undefined}
        ref={ref}
        className={cn(className, active && isActiveClassName)}
        style={style}
        {...restProps}
      >
        {children}
      </button>
    )
  },
)

ColorEditorControl.displayName = 'ColorEditorControl'
