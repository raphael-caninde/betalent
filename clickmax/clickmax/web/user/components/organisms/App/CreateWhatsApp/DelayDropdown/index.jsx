'use client'

import { Checkbox, Icons } from '@/components/atoms'
import { MessagesSchema } from '@/schemas'
import { globalStore } from '@/store'
import { whatsAppEditorActions } from '@/store/ducks/whatsAppEditor'
import { cn } from '@/utils/classnames'
import { Dropdown, Input } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useSnapshot } from 'valtio'

export default function DelayDrowpdown ({ refferId }) {
  const t2 = useTranslations('CreateWhatsApp.Body.DropdownDelay')

  const [open, setOpen] = useState(false)
  const [delayTyping, setDelayTyping] = useState(false)

  const {
    whatsAppEditor: { messageBodyPartsItem },
  } = useSnapshot(globalStore)

  const verifyIndex = whatsAppEditorActions.findIndexById(refferId)

  const {
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(MessagesSchema.whatsAppDelay),
    mode: 'all',
  })

  const onSubmit = handleSubmit((data) => {
    whatsAppEditorActions.setContentById(refferId, data)
  })

  useEffect(() => {
    setValue('delayTyping', messageBodyPartsItem[verifyIndex]?.delayTyping)
    setValue('delayMessage', messageBodyPartsItem[verifyIndex]?.delayMessage)
    setDelayTyping(messageBodyPartsItem[verifyIndex]?.delayTyping > 0)
  }, [messageBodyPartsItem])

  return (
    <Dropdown.Root open={open}
      onOpenChange={() => setOpen(!open)}
    >
      <Dropdown.Trigger>
        <button type="button" className='w-[46px]'>
          {messageBodyPartsItem[verifyIndex]?.delayMessage > 0
            ? (
            <div className='flex items-center justify-center gap-1'>
              <Icons.Timer width={18} height={18} stroke="#20009E" />
              <span className="text-[13px] leading-[120%] pt-px text-primary-700 -tracking-[0.065px]">
                {messageBodyPartsItem[verifyIndex]?.delayMessage}s
              </span>
            </div>
              )
            : (
            <Icons.Timer
              width={18}
              height={18}
              stroke={open ? '#363940' : '#7A8696'}
            />
              )}
        </button>
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content
          sideOffset={240}
          align="center"
          side="right"
          className={cn(
            'dropdown-shadow z-30 flex flex-col p-6 min-w-[246px] max-w-[246px] w-full rounded-lg gap-0 relative'
          )}
        >
          <p className="text-base leading-[130%] -tracking-[0.08px] font-semibold text-[#000]">
            {t2('titleDuration')}
          </p>
          <label className="text-sm mt-8 leading-[120%] -tracking-[0.07px] text-black-base">
            {t2('duration')}
          </label>
          <div className="flex gap-4 mt-4 items-center">
            <Input.Field
              id="delayMessage"
              value={watch('delayMessage')}
              className="flex items-center justify-center h-[48px] w-[71px] border border-gray-400 rounded-[4px] text-sm text-black-base"
              placeholder="00"
              error={'delayMessage' in errors}
              onChange={(e) => {
                setValue('delayMessage', +(e.target.value))
              }}
            />
            <span className="text-sm leading-[120%] -tracking-[0.07px] text-[#000]">
              {t2('seconds')}
            </span>
          </div>
          {('delayMessage' in errors) &&
            <div className='text-[12px] mt-2 flex flex-wrap leading-[120%] -tracking-[0.07px] text-[#000]'>
              {t2('maxItems')}
            </div>
          }
          <Checkbox
            checked={delayTyping}
            containerClass="mt-6 w-full gap-4"
            label={<span className="flex w-full">{t2('seeTyping')}</span>}
            onCheckedChange={(checked) => {
              if (checked) {
                setValue('delayTyping', 5)
                setDelayTyping(true)

                return
              }
              setValue('delayTyping', 1)
              setDelayTyping(false)
            }}
          />
          <div className="flex w-full justify-between items-center mt-[56px]">
            <button
              type="button"
              className="text-[13px] leading-[120%] text-[#00F] -tracking-[0.065px]"
              onClick={onSubmit}
            >
              {t2('apply')}
            </button>
            <button
              type="button"
              className="text-[13px] leading-[120%] text-gray-500 -tracking-[0.065px]"
              onClick={() => {
                whatsAppEditorActions.removeContent(refferId, 'delayMessage')
                whatsAppEditorActions.removeContent(refferId, 'delayTyping')
              }}
            >
              {t2('remove')}
            </button>
          </div>
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  )
}
