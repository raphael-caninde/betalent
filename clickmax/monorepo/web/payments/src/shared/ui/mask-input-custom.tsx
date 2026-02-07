import { forwardRef, useState } from 'react'
import type { FieldValues } from 'react-hook-form'
import InputMask, { type Props as InputMaskProps, type ReactInputMask } from 'react-input-mask'
import { cn } from '@/shared/lib/classnames'
import { InputStyleFormatter } from '../lib/input-style-formatter'
import { useConfigs } from '../model/use-configs'

type InputProps = InputMaskProps & {
  label?: string
  mask: string
  error?: FieldValues
}

const MaskInputCustom = forwardRef<ReactInputMask, InputProps>(({ mask, error, ...props }, ref) => {
  const [isFocused, setIsFocused] = useState(false)

  const { configs } = useConfigs()

  const inputStyles = InputStyleFormatter({ configs, isFocused })

  return (
    <div className="flex w-full flex-col gap-3">
      <InputMask
        ref={ref}
        mask={mask}
        className={cn(
          'h-[40px] w-full rounded-[4px] border border-[#D7DDE6] bg-[#FFF] p-4 shadow-sm placeholder:text-[--placeholder-color] focus:outline-none focus:ring-2 focus:ring-blue-500',
          'font-manrope font-medium text-sm leading-[21px]',
        )}
        {...props}
        onFocus={() => {
          setIsFocused(true)
        }}
        onBlur={() => {
          setIsFocused(false)
        }}
        style={inputStyles}
      />
      {error && (
        <p className="font-manrope font-medium text-red-800 text-sm leading-[150%]">
          {error.message ? error.message : 'Campo obrigatório'}
        </p>
      )}
    </div>
  )
})

MaskInputCustom.displayName = 'MaskInputCustom'

export default MaskInputCustom
