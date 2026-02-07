'use client'

import { Button, Input } from '@clickmax/ui'
import { useEffect, useState } from 'react'
import { InputFieldCustom, Popover } from '@/components/atoms'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslations } from 'next-intl'

const ImageSchema = {
  imageUrl: z.object({
    name: z.string().min('1', 'name'),
  }),
}

export default function InputPopover ({
  title,
  label,
  trigger,
  inputPlaceholder,
  submit,
  defaultValue,
  onOpenChange,
  ...props
}) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState(defaultValue ?? '')

  useEffect(() => {
    if (open && defaultValue) setValue(defaultValue)
    else if (!open) setValue('')
  }, [defaultValue, open])

  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ImageSchema.imageSchema),
    mode: 'all',
  })

  function handleOpen (popoverOpen) {
    setOpen(popoverOpen)
    onOpenChange?.(popoverOpen)
  }

  const onSubmit = handleSubmit(async (data) => {
    submit(data.name)
  })

  const t = useTranslations('InputPopover')

  return (
    <Popover.Popover open={open} onOpenChange={handleOpen} {...props}>
      <Popover.PopoverTrigger>{trigger}</Popover.PopoverTrigger>
      <Popover.PopoverContent
        className='p-0'
        onClick={event => event.stopPropagation()}
      >
        <div className='flex h-[72px] border-b border-gray-300 p-5'>
          <Popover.PopoverClose className='absolute right-[20px]'>
            x
          </Popover.PopoverClose>
          <p className='font-manrope text-base font-semibold leading-[130%]'>
            {title}
          </p>
        </div>

        <div className='flex flex-col gap-8 p-5'>
          <div>
            {label}

            <InputFieldCustom
              placeholder={inputPlaceholder}
              value={value}
              onChange={event => setValue(event.target.value)}
            />

            <Input.Field
              {...register('name')}
              id='name'
              placeholder={inputPlaceholder}
              error={'name' in errors}
            />
          </div>

          <Button
            type='button'
            variant='solid'
            colorScheme='primary'
            className='min-w-[166px]'
            onClick={() => onSubmit(value)}
          >
            {t('save')}
          </Button>
        </div>
      </Popover.PopoverContent>
    </Popover.Popover>
  )
}
