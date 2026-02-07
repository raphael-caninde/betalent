import type { Editor } from '@tiptap/react'
import { forwardRef, useCallback } from 'react'
import { cn } from '../cn'
import { useEditorTextContext } from '../editor-context'
import { type ImageProps, setEditorImage } from './editor-actions'

export interface ImageEditorControlProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean
  isActive?: Editor['isActive']
  interactive?: boolean
  children: React.ReactNode
  name?: string
  isDisabled?: (editor: Editor) => boolean
  onClick?: () => void
  isActiveClassName?: string
  className?: string
  srcUrl?: string
  styleImageProps?: string
  imageProps?: ImageProps
}

export const ImageEditorControl = forwardRef<HTMLButtonElement, ImageEditorControlProps>(
  (props, ref) => {
    const {
      className,
      style,
      interactive = true,
      isActiveClassName,
      name,
      disabled,
      children,
      onClick,
      srcUrl,
      styleImageProps,
      imageProps,
      ...restProps
    } = props

    const { editor } = useEditorTextContext()

    const active = Boolean(editor?.isActive('image'))

    const handleSetImage = useCallback(() => {
      if (editor) {
        setEditorImage(editor, srcUrl, styleImageProps, imageProps)
      }
    }, [editor, srcUrl, styleImageProps, imageProps])

    return (
      <button
        type="button"
        onClick={() => {
          handleSetImage()
          if (onClick) {
            onClick()
          }
        }}
        disabled={Boolean(!editor)}
        tabIndex={interactive ? 0 : -1}
        aria-label={name || '_image'}
        title={name || '_image'}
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

ImageEditorControl.displayName = 'ImageEditorControl'
