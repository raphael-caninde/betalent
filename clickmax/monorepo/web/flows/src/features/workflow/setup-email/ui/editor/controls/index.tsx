import type { TextEditorControlProps } from '@clickmax/email-builder'
import {
  CustomTextEditorControl,
  DividerEditorControl,
  ImageEditorControl,
  TextEditorControl,
} from '@clickmax/email-builder'
import { forwardRef } from 'react'
import { tv } from 'tailwind-variants'
import type { EditorControl } from '@/features/workflow/setup-email/model/email-editor-helpers'
import { useEditorContext } from '@/features/workflow/setup-email/model/use-editor-context'

const controlVariants = tv({
  base:
    'flex flex-col items-center justify-between ' +
    'rounded-lg border border-gray-300' +
    ' font-manrope text-xs font-semibold text-black-base' +
    ' transition disabled:text-gray-300 data-[active=true]:border-primary-600 data-[active=true]:bg-[#f8f9fa]',
  variants: {
    variant: {
      icon: 'p-2',
      text: 'px-4 py-3',
      standard: 'h-[60px] w-[58px] p-3 text-[9px] leading-[10.8px]',
    },
  },
  defaultVariants: { variant: 'standard' },
})

type EmailEditorControlVariants = 'standard' | 'icon' | 'text'

interface EmailEditorControlProps
  extends Omit<TextEditorControlProps, 'typeControl' | 'children' | 'onClick'>,
    EditorControl {}

export const EmailEditorControl = forwardRef<HTMLButtonElement, EmailEditorControlProps>(
  ({ className, icon, text, onClick, typeControl, styleProps, ...restProps }, ref) => {
    const editor = useEditorContext()

    const variant: EmailEditorControlVariants = icon && text ? 'standard' : icon ? 'icon' : 'text'

    const _className = controlVariants({ variant, className })
    const handleClick = () => onClick?.(editor)
    const children = (
      <>
        {icon}
        {text ? <div>{text}</div> : null}
      </>
    )

    const props = {
      ...restProps,
      onClick: handleClick,
      className: _className,
      children,
    }

    if (!typeControl || typeControl === 'customLink') return <button ref={ref} {...props} />

    switch (typeControl) {
      case 'customDivider':
        return <DividerEditorControl ref={ref} styleHrProps={styleProps} {...props} />
      case 'customNodeText':
      case 'customText':
        return (
          <CustomTextEditorControl
            ref={ref}
            styleSpanProps={styleProps}
            typeText={typeControl}
            {...props}
          />
        )
      case 'customImage':
        return <ImageEditorControl ref={ref} styleImageProps={styleProps} {...props} />
      default:
        return <TextEditorControl ref={ref} typeControl={typeControl} {...props} />
    }
  },
)

EmailEditorControl.displayName = 'EmailEditorControl'
