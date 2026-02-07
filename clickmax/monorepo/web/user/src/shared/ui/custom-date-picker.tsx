import { forwardRef } from 'react'
import Icons from '@/components/atoms/icons'

interface CustomDatePickerProps {
  value: string
  onClick: () => void
  isOpen: boolean
}

export const CustomDatePicker = forwardRef<HTMLButtonElement, CustomDatePickerProps>(
  ({ value, onClick }, ref) => (
    <button
      type="button"
      className="flex w-full min-w-[170px] items-center justify-between gap-2 rounded-lg border px-3 py-2 text-neutral-900 text-sm transition-colors placeholder:text-[#989EA4] focus:outline-none focus:ring-1"
      onClick={onClick}
      ref={ref}
    >
      {value ? (
        <p className="text-black-base text-sm leading-[150%]">{value}</p>
      ) : (
        <div className="flex gap-5">
          <p className="pl-[18px] text-black-base text-sm leading-[150%]">/</p>
          <p className="text-black-base text-sm leading-[150%]">/</p>
        </div>
      )}
      <Icons.CalenderV2 className="h-4 w-4 stroke-slate-10" />
    </button>
  ),
)
