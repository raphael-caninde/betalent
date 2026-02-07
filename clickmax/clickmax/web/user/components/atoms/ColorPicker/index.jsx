'use client'

import {
  forwardRef,
  useEffect,
  useState,
} from 'react'
import { tv } from 'tailwind-variants'
import {
  DrawerInput,
  DrawerInputAdornment,
  DrawerInputAdornmentWrapper,
  Icons,
  Popover
} from '@/components/atoms'
import { cn } from '@/utils/classnames'
import { displayColor, getColorValue, isColor, isColorEqual } from '@/constants/color-helpers'
import { useTranslations } from 'next-intl'

const buttonVariants = tv({
  base: 'h-6 w-6 rounded ring-transparent',
  variants: {
    selected: { true: 'ring-4 ring-primary-900' },
    outline: { true: 'outline outline-1 outline-gray-200' },
  },
})

export const ColorPickerButton = forwardRef(
  (
    {
      color,
      selected,
      className,
      children,
      outline,
      disableBackground,
      ...props
    },
    ref
  ) => (
    <button
      type='button'
      ref={ref}
      style={{
        backgroundColor: disableBackground ? undefined : displayColor(color),
      }}
      className={cn(buttonVariants({ selected, outline }), className)}
      {...props}
    >
      {children ??
        (color === '' ? <Icons.DiagonalLineIcon stroke='#eb5038' /> : null)}
    </button>
  )
)

ColorPickerButton.displayName = 'ColorPickerButton'

export const ColorPickerField = forwardRef(
  (
    { className, size, onChangeColor, color, onBlur, onKeyDown, ...props },
    ref
  ) => {
    const [internalValue, setInternalValue] = useState(getColorValue(color))

    useEffect(() => setInternalValue(getColorValue(color)), [color])

    return (
      <DrawerInputAdornmentWrapper
        className={className}
        size={size}
        leftAdornment={
          <DrawerInputAdornment size={size} side='left'>
            #
          </DrawerInputAdornment>
        }
      >
        <DrawerInput
          ref={ref}
          size={size}
          withAdornment
          adornmentSide='left'
          maxLength={7}
          value={internalValue}
          onChange={e => setInternalValue(e.target.value)}
          onBlur={(e) => {
            if (isColor(internalValue)) onChangeColor(internalValue)
            else setInternalValue(color)

            onBlur?.(e)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && isColor(internalValue)) {
              onChangeColor(internalValue)
            }
            onKeyDown?.(e)
          }}
          {...props}
        />
      </DrawerInputAdornmentWrapper>
    )
  }
)

ColorPickerField.displayName = 'ColorPickerField'

export function ColorPickerRoot ({
  color,
  onChangeColor,
  options,
  hideRootInput,
  popoverSide = 'right',
  popoverSideOffset,
  children,
}) {
  function handleChangeColor (value) {
    onChangeColor(displayColor(value))
  }

  const t = useTranslations('Components.ColorPicker')

  return (
    <Popover.Popover>
      <div className='flex items-center gap-[12px]'>
        <Popover.PopoverTrigger>{children}</Popover.PopoverTrigger>

        {hideRootInput
          ? null
          : (
          <Popover.PopoverAnchor>
            <ColorPickerField
              size='small'
              color={color}
              onChangeColor={handleChangeColor}
              className='text-gray-500'
            />
          </Popover.PopoverAnchor>
            )}

        <Popover.PopoverContent
          className='p-0'
          side={popoverSide}
          sideOffset={popoverSideOffset}
        >
          <div className='flex border-b border-gray-300 px-5 py-6'>
            <Popover.PopoverClose className='absolute right-[20px] flex h-6 w-6 items-center justify-center'>
              <span>x</span>
            </Popover.PopoverClose>
            <p className='font-manrope text-base font-semibold leading-[140%]'>
              {t('selectColor')}
            </p>
          </div>

          <div className='flex flex-col gap-6 px-4 py-6'>
            <div className='grid grid-cols-7 gap-4'>
              {options.map(({ color: optColor, outline }) =>
                optColor !== null
                  ? (
                      <ColorPickerButton
                        key={optColor}
                        color={optColor}
                        selected={isColorEqual(optColor, color)}
                        outline={outline && !isColorEqual(optColor, color)}
                        onClick={() => handleChangeColor(optColor)}
                      />
                    )
                  : (
                      <div key='empty' />
                    )
              )}
            </div>

            <div className='flex items-center justify-between'>
              <span className='text-sm leading-[21px] text-gray-500'>
                {t('typeHex')}
              </span>

              <ColorPickerField
                color={color}
                onChangeColor={handleChangeColor}
              />
            </div>
          </div>
        </Popover.PopoverContent>
      </div>
    </Popover.Popover>
  )
}
