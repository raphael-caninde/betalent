import type { InputField } from '@clickmax/ui'
import type { PopoverContentProps } from '@radix-ui/react-popover'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { type ButtonHTMLAttributes, forwardRef, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { tv } from 'tailwind-variants'
import { displayColor, getColorValue, isColor, isColorEqual } from '@/constants/color-helpers'
import { cn } from '@/shared/lib/classnames'
import type { ColorPickerOption } from '@/utils/types'
import { DrawerInput, DrawerInputAdornment, DrawerInputAdornmentWrapper } from '../drawer-input'
import Icons from '../icons'
import * as Popover from '../popover'

interface ColorPickerButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  color: string
  selected?: boolean
  outline?: boolean
  disableBackground?: boolean
}

const buttonVariants = tv({
  base: 'h-6 w-6 rounded ring-transparent',
  variants: {
    selected: { true: 'ring-4 ring-primary-900' },
    outline: { true: 'outline outline-1 outline-gray-200' },
  },
})

export const ColorPickerButton = forwardRef<HTMLButtonElement, ColorPickerButtonProps>(
  ({ color, selected, className, children, outline, disableBackground, ...props }, ref) => (
    <button
      type="button"
      ref={ref}
      style={{
        backgroundColor: disableBackground ? undefined : displayColor(color),
      }}
      className={cn(buttonVariants({ selected, outline }), className)}
      {...props}
    >
      {children ?? (color === '' ? <Icons.DiagonalLineIcon stroke="#eb5038" /> : null)}
    </button>
  ),
)

ColorPickerButton.displayName = 'ColorPickerButton'

interface ColorPickerFieldProps
  extends Omit<ComponentPropsWithoutRef<typeof InputField>, 'value' | 'onChange'> {
  color: string
  onChangeColor: (color: string) => void
}

export const ColorPickerField = forwardRef<HTMLInputElement, ColorPickerFieldProps>(
  ({ className, size, onChangeColor, color, onBlur, onKeyDown, ...props }, ref) => {
    const [internalValue, setInternalValue] = useState(getColorValue(color))

    useEffect(() => setInternalValue(getColorValue(color)), [color])

    return (
      <DrawerInputAdornmentWrapper
        className={className}
        size={size}
        leftAdornment={
          <DrawerInputAdornment size={size} side="left">
            #
          </DrawerInputAdornment>
        }
      >
        <DrawerInput
          ref={ref}
          size={size}
          withAdornment
          adornmentSide="left"
          value={internalValue}
          onChange={(e) => setInternalValue(e.target.value)}
          onBlur={(e) => {
            if (isColor(internalValue)) onChangeColor(internalValue)
            else setInternalValue(color)

            onBlur?.(e)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && isColor(internalValue)) onChangeColor(internalValue)
            onKeyDown?.(e)
          }}
          {...props}
        />
      </DrawerInputAdornmentWrapper>
    )
  },
)

ColorPickerField.displayName = 'ColorPickerField'

interface ColorPickerProps {
  color: string
  onChangeColor: (color: string) => void
  options: ColorPickerOption[]
  hideRootInput?: boolean
  popoverSide?: PopoverContentProps['side']
  popoverSideOffset?: PopoverContentProps['sideOffset']
  children: ReactNode
}

export function ColorPickerRoot({
  color,
  onChangeColor,
  options,
  hideRootInput,
  popoverSide = 'right',
  popoverSideOffset,
  children,
}: ColorPickerProps) {
  function handleChangeColor(value: string) {
    onChangeColor(displayColor(value))
  }

  const { t: translations } = useTranslation()
  const t = translations('Components.ColorPicker', { returnObjects: true })

  return (
    <Popover.Popover>
      <div className="flex items-center gap-[12px]">
        <Popover.PopoverTrigger asChild>{children}</Popover.PopoverTrigger>

        {hideRootInput ? null : (
          <Popover.PopoverAnchor asChild>
            <ColorPickerField
              size="medium"
              color={color}
              onChangeColor={handleChangeColor}
              className="w-32 text-gray-500"
            />
          </Popover.PopoverAnchor>
        )}

        <Popover.PopoverContent className="p-0" side={popoverSide} sideOffset={popoverSideOffset}>
          <div className="flex border-gray-300 border-b px-5 py-6">
            <Popover.PopoverClose className="absolute right-[20px] flex h-6 w-6 items-center justify-center">
              <span>x</span>
            </Popover.PopoverClose>
            <p className="font-manrope font-semibold text-base leading-[140%]">{t.selectColor}</p>
          </div>

          <div className="flex flex-col gap-6 px-4 py-6">
            <div className="grid grid-cols-7 gap-4">
              {options.map(({ color: optColor, outline }) =>
                optColor !== null ? (
                  <ColorPickerButton
                    key={optColor}
                    color={optColor}
                    selected={isColorEqual(optColor, color)}
                    outline={outline && !isColorEqual(optColor, color)}
                    onClick={() => handleChangeColor(optColor)}
                  />
                ) : (
                  <div key="empty" />
                ),
              )}
            </div>

            <div className="flex items-center justify-between">
              <span className="text-gray-500 text-sm leading-[21px]">{t.typeHex}</span>

              <ColorPickerField color={color} onChangeColor={handleChangeColor} />
            </div>
          </div>
        </Popover.PopoverContent>
      </div>
    </Popover.Popover>
  )
}
