import type { Editor } from '@tiptap/react'
import { forwardRef, useCallback } from 'react'
import { cn } from '../cn'
import { useEditorTextContext } from '../editor-context'
import { setDivider } from './editor-actions'

export interface HorizontalRuleEditorControlProps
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
  styleHrProps?: string
}

export const DividerEditorControl = forwardRef<HTMLButtonElement, HorizontalRuleEditorControlProps>(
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
      styleHrProps,
      ...restProps
    } = props

    const { editor } = useEditorTextContext()

    const active = Boolean(editor?.isActive('customDivider'))

    const handleSetHorizontalRule = useCallback(() => {
      if (editor) {
        setDivider(editor, styleHrProps)
      }
    }, [editor, styleHrProps])

    return (
      <button
        type="button"
        onClick={() => {
          handleSetHorizontalRule()
          if (onClick) {
            onClick()
          }
        }}
        disabled={Boolean(!editor)}
        tabIndex={interactive ? 0 : -1}
        aria-label={name || '_divider'}
        title={name || '_divider'}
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

DividerEditorControl.displayName = 'DividerEditorControl'
