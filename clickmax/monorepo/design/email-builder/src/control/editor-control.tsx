import type { Editor } from '@tiptap/react'
import { forwardRef, useCallback } from 'react'
import { cn } from '../cn'
import { useEditorTextContext } from '../editor-context'
import {
  type ActiveAlignAttributeKeys,
  type ActiveAttributeKeys,
  type EditorActionType,
  getEditorAction,
} from './editor-actions'

export interface TextEditorControlProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean
  isActive?: Editor['isActive']
  interactive?: boolean
  children: React.ReactNode
  isDisabled?: (editor: Editor) => boolean
  onClick?: () => void
  typeControl: EditorActionType
  isActiveClassName?: string
  className?: string
  name?: string
}

type HeadingParams = [string, { level: number }]
type AlignParams = [string, { textAlign: string }]

const activeAttributesParams: Record<ActiveAttributeKeys, HeadingParams> = {
  h1: ['heading', { level: 1 }],
  h2: ['heading', { level: 2 }],
  h3: ['heading', { level: 3 }],
  h4: ['heading', { level: 4 }],
  h5: ['heading', { level: 5 }],
  h6: ['heading', { level: 6 }],
}

const activeAlignAttributesParams: Record<ActiveAlignAttributeKeys, AlignParams> = {
  alignLeft: ['', { textAlign: 'left' }],
  alignCenter: ['', { textAlign: 'center' }],
  alignRight: ['', { textAlign: 'right' }],
  alignJustify: ['', { textAlign: 'justify' }],
}

type AttributeReturnType = HeadingParams | AlignParams | [EditorActionType]

export const TextEditorControl = forwardRef<HTMLButtonElement, TextEditorControlProps>(
  (props, ref) => {
    const {
      className,
      style,
      interactive = true,
      isActiveClassName,
      disabled,
      typeControl,
      name,
      children,
      onClick,
      ...restProps
    } = props

    const { editor } = useEditorTextContext()

    const activeAttributes = (): AttributeReturnType => {
      if (typeControl in activeAttributesParams) {
        return activeAttributesParams[typeControl as ActiveAttributeKeys]
      }
      if (typeControl in activeAlignAttributesParams) {
        return activeAlignAttributesParams[typeControl as ActiveAlignAttributeKeys]
      }
      return [typeControl]
    }

    const [type, attributes] = activeAttributes()
    const active = editor?.isActive(type, attributes)

    const handleAction = useCallback(() => {
      if (editor) {
        const action = getEditorAction(editor, typeControl)
        action()
      }
    }, [editor, typeControl])

    return (
      <button
        type="button"
        onClick={() => {
          handleAction()
          if (onClick) {
            onClick()
          }
        }}
        disabled={Boolean(!editor)}
        tabIndex={interactive ? 0 : -1}
        aria-label={name || `_${typeControl}`}
        title={name || `_${typeControl}`}
        data-interactive={interactive || undefined}
        data-disabled={disabled || undefined}
        data-active={active || undefined}
        aria-pressed={(active && interactive) || undefined}
        aria-hidden={!interactive || undefined}
        ref={ref}
        className={cn(className, editor?.isActive(typeControl) && isActiveClassName)}
        style={style}
        {...restProps}
        // onMouseDown={(event) => {
        // 	event.preventDefault()
        // 	onMouseDown?.(event)
        // }}
      >
        {children}
      </button>
    )
  },
)

TextEditorControl.displayName = 'EditorControl'
