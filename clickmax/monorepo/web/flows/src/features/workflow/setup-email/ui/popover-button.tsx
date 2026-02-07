import type { SendEmailMessageStep } from '@clickmax/flows-sdk'
import { Button } from '@clickmax/ui'
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from '@radix-ui/react-popover'
import { useEffect, useState } from 'react'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { getHTMLContent, parseHTML } from '@/shared/lib/dom-helpers'
import { findButtonsInDOM } from '@/shared/lib/email-builder-helpers'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { ButtonCursor, X } from '@/shared/ui/icons'
import { Input } from '@/shared/ui/input'
import { SheetLabel } from '@/shared/ui/sheet'

interface PopoverButtonProps {
  buttonLabel: string
  buttonHref: string
  stepId: string
  buttonIndex: number
}

export function PopoverButton({
  buttonLabel,
  buttonHref,
  stepId,
  buttonIndex,
}: PopoverButtonProps) {
  const { updateEmailStepContent, getStepById } = useWorkflowStep()
  const [openPopover, setOpenPopover] = useState(false)
  const [url, setUrl] = useState(buttonHref)
  const step = getStepById<SendEmailMessageStep>(stepId)
  const content = step?.input?.message?.content

  useEffect(() => setUrl(buttonHref), [buttonHref])

  function handleUpdateButtonLink() {
    if (!content) return

    const doc = parseHTML(content)
    const allBtns = findButtonsInDOM(doc)

    const linkToUpdate = allBtns[buttonIndex]

    if (!linkToUpdate) return

    linkToUpdate.setAttribute('data-href', url)

    const newContent = getHTMLContent(doc)
    const buttons = allBtns.map((btn) => ({
      label: btn.innerText,
      href: btn.dataset.href ?? '',
    }))

    updateEmailStepContent(stepId, newContent, buttons)
    setOpenPopover(false)
  }

  const { t } = useLocalTranslation('workflowFeatures.setupEmail.buttonPopover')

  return (
    <Popover open={openPopover} onOpenChange={setOpenPopover}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex w-full items-center gap-4 rounded-lg border border-transparent bg-workflow-muted p-4 transition-all ease-out hover:border-primary-500 hover:border-solid data-[state=open]:border-primary-500 data-[state=open]:border-solid"
        >
          <ButtonCursor className="size-6 text-gray-400" />
          <span className="font-manrope font-medium text-black-base text-sm leading-[16.8px]">
            {buttonLabel}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="right"
        sideOffset={38}
        className="w-[319px] rounded-2xl bg-white p-0 shadow-2xl"
      >
        <div className="flex flex-col">
          <div className="relative flex items-center px-5 py-6">
            <span className="font-semibold leading-[20.8px]">{buttonLabel}</span>
            <PopoverClose asChild>
              <X className="absolute right-5 size-8 cursor-pointer text-gray-900" />
            </PopoverClose>
          </div>
          <div className="space-y-4 border-gray-300 border-t p-6 py-6">
            <SheetLabel htmlFor="button-href" className="leading-4">
              {t('urlLabel')}
            </SheetLabel>
            <Input
              value={url}
              id="button-href"
              onChange={(e) => setUrl(e.target.value)}
              placeholder={t('urlPlaceholder')}
            />
            {/* <div className='flex items-center justify-between pt-2'>
              <SheetLabel htmlFor='title' className='-mb-1 leading-4'>
                Ação adicional
              </SheetLabel>
              <Switch
                checked={actionChecked}
                onCheckedChange={setActionChecked}
                title='Adicionar legenda'
              />
            </div>
            <button className='flex w-full items-center gap-2 rounded-lg bg-[#FFF7D9] px-6 py-7 text-sm font-semibold'>
              <Thunder className='size-9' />
              Executa uma ação
            </button> */}
            <Button onClick={handleUpdateButtonLink} className="max-w-44" type="button">
              {t('save')}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
