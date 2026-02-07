import { Button } from '@clickmax/ui'
import type { PopoverProps } from '@radix-ui/react-popover'
import { type ReactNode, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Input } from '../input'
import * as Popover from '../popover'

interface InputPopoverProps extends Omit<PopoverProps, 'children' | 'open'> {
  title: ReactNode
  trigger: ReactNode
  label?: ReactNode
  inputPlaceholder?: string
  defaultValue?: string
  onSubmit: (value: string) => void
}

export function InputPopover({
  title,
  label,
  trigger,
  inputPlaceholder,
  onSubmit,
  defaultValue,
  onOpenChange,
  ...props
}: InputPopoverProps) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState(defaultValue ?? '')

  useEffect(() => {
    if (open && defaultValue) setValue(defaultValue)
    else if (!open) setValue('')
  }, [defaultValue, open])

  function handleOpen(popoverOpen: boolean) {
    setOpen(popoverOpen)
    onOpenChange?.(popoverOpen)
  }

  const { t: translations } = useTranslation()
  const t = translations('common.Actions', { returnObjects: true })

  return (
    <Popover.Popover open={open} onOpenChange={handleOpen} {...props}>
      <Popover.PopoverTrigger asChild>{trigger}</Popover.PopoverTrigger>
      <Popover.PopoverContent className="p-0" onClick={(event) => event.stopPropagation()}>
        <div className="flex h-[72px] border-gray-300 border-b p-5">
          <Popover.PopoverClose className="absolute right-[20px]">x</Popover.PopoverClose>
          <p className="font-manrope font-semibold text-base leading-[130%]">{title}</p>
        </div>

        <div className="flex flex-col gap-8 p-5">
          <div>
            {label}

            <Input
              placeholder={inputPlaceholder}
              value={value}
              onChange={(event) => setValue(event.target.value)}
            />
          </div>

          <Button
            type="button"
            variant="solid"
            colorScheme="primary"
            className="min-w-[166px]"
            onClick={() => onSubmit(value)}
          >
            {t.save}
          </Button>
        </div>
      </Popover.PopoverContent>
    </Popover.Popover>
  )
}
