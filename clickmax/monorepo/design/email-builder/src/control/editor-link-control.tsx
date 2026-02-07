import type { Editor } from '@tiptap/react'
import { forwardRef, useCallback } from 'react'
import { cn } from '../cn'
import { useEditorTextContext } from '../editor-context'
import { getEditorLinkAction, type LinkProps } from './editor-actions'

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
  hrefUrl?: string
  content?: string
  styleLinkProps?: string
  typeCustom?: 'setLink' | 'unsetLink' | 'createLink'
  linkProps?: LinkProps
}

export const LinkEditorControl = forwardRef<HTMLButtonElement, TextEditorControlProps>(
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
      hrefUrl,
      styleLinkProps,
      typeCustom = 'setLink',
      linkProps,
      content,
      ...restProps
    } = props

    const { editor } = useEditorTextContext()

    const active = editor?.isActive('link')

    const handleAction = useCallback(() => {
      if (editor) {
        if (!active && typeCustom === 'createLink' && content) {
          const action = getEditorLinkAction(
            editor,
            typeCustom,
            hrefUrl,
            styleLinkProps,
            linkProps,
            content,
          )
          action()
        }
        const action = getEditorLinkAction(editor, typeCustom, hrefUrl, styleLinkProps, linkProps)
        action()
      }
    }, [editor])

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
        aria-label={name || '_link'}
        title={name || '_link'}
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

LinkEditorControl.displayName = 'LinkEditorControl'
