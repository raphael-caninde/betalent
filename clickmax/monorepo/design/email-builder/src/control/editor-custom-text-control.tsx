import type { Editor } from '@tiptap/react'
import { forwardRef, useCallback } from 'react'
import { cn } from '../cn'
import { useEditorTextContext } from '../editor-context'
import { getEditorTextActions } from './editor-actions'

export interface CustomTextEditorControlProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean
  isActive?: Editor['isActive']
  interactive?: boolean
  children: React.ReactNode
  isDisabled?: (editor: Editor) => boolean
  onClick?: () => void
  isActiveClassName?: string
  className?: string
  name?: string
  styleSpanProps?: string
  typeText: 'customText' | 'customNodeText'
}

export const CustomTextEditorControl = forwardRef<HTMLButtonElement, CustomTextEditorControlProps>(
  (props, ref) => {
    const {
      className,
      style,
      interactive = true,
      isActiveClassName,
      disabled,
      children,
      name,
      onClick,
      styleSpanProps,
      typeText,
      ...restProps
    } = props

    const { editor } = useEditorTextContext()

    const active = Boolean(editor?.isActive(typeText))

    const handleCustomText = useCallback(() => {
      if (editor) {
        const actions = getEditorTextActions(editor, styleSpanProps)
        if (typeText === 'customNodeText') {
          actions.setNodeText()
          return
        }
        actions.setCustomText()
      }
    }, [editor, styleSpanProps])

    return (
      <button
        type="button"
        onClick={() => {
          handleCustomText()
          if (onClick) {
            onClick()
          }
        }}
        disabled={Boolean(!editor)}
        tabIndex={interactive ? 0 : -1}
        aria-label={name || '_customText'}
        title={name || '_customText'}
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

CustomTextEditorControl.displayName = 'CustomTextEditorControl'
