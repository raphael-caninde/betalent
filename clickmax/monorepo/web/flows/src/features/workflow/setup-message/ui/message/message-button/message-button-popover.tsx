import { Button } from '@clickmax/ui'
import type { ReactElement } from 'react'
import { AddNodeMenu } from '@/features/workflow/add-node/ui/add-node-menu'
import { EmptyNextStepButton } from '@/features/workflow/next-step-button/ui/empty-next-step-button'
import { SelectedNextStepButton } from '@/features/workflow/next-step-button/ui/selected-next-step-button'
import { useMessageButtonPopover } from '@/features/workflow/setup-message/model/use-message-button-popover'
import type { MessageButtonItemProps } from '@/features/workflow/setup-message/ui/message/message-button/message-button-item'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { Input } from '@/shared/ui/input'
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverHeaderTitle,
  PopoverTrigger,
} from '@/shared/ui/popover'
import { SheetLabel } from '@/shared/ui/sheet'

export interface MessageButtonPopoverProps extends MessageButtonItemProps {
  children: ReactElement
}

export function MessageButtonPopover({ step, button, children }: MessageButtonPopoverProps) {
  const {
    openPopover,
    setOpenPopover,
    label,
    setLabel,
    labelInvalid,
    url,
    setUrl,
    urlInvalid,
    targetType,
    setTargetType,
    stepTarget,
    handleSaveButton,
    handleDeleteButton,
  } = useMessageButtonPopover({ step, button })

  const { t } = useLocalTranslation('workflowFeatures.setupMessage.button.popover')

  return (
    <Popover open={openPopover} onOpenChange={setOpenPopover}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent
        side="right"
        sideOffset={38}
        className="w-[319px] rounded-2xl bg-white p-0 shadow-2xl"
      >
        <PopoverHeader>
          <PopoverHeaderTitle>{t('title')}</PopoverHeaderTitle>
        </PopoverHeader>
        <div className="space-y-5 p-5">
          <div className="grid">
            <SheetLabel htmlFor="button-label" className="leading-4">
              {t('textLabel')}
            </SheetLabel>
            <Input
              value={label}
              id="button-label"
              onChange={(e) => setLabel(e.target.value)}
              error={labelInvalid}
              textError={labelInvalid ? t('labelInvalid') : undefined}
            />
          </div>
          <div className="grid">
            <SheetLabel htmlFor="button-href" className="flex gap-2 leading-4">
              {t('urlLabel')}
            </SheetLabel>

            <Input
              id="button-href"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              error={urlInvalid}
              textError={urlInvalid ? t('urlInvalid') : undefined}
              placeholder={t('urlPlaceholder')}
            />
          </div>
          <div className="grid">
            <SheetLabel className="flex gap-2 leading-4">{t('actionLabel')}</SheetLabel>
            {targetType ? (
              <SelectedNextStepButton
                className="px-3 py-4"
                nextStepType={targetType}
                nextStep={stepTarget}
                onClick={() => setOpenPopover(false)}
                onClear={() => setTargetType(undefined)}
              />
            ) : (
              <Popover>
                <PopoverTrigger asChild>
                  <EmptyNextStepButton className="p-3">{t('emptyAction')}</EmptyNextStepButton>
                </PopoverTrigger>
                <PopoverContent
                  side="right"
                  sideOffset={38}
                  className="max-w-[213px] p-0"
                  onClick={(event) => event.stopPropagation()}
                >
                  <AddNodeMenu onSelect={setTargetType} />
                </PopoverContent>
              </Popover>
            )}
          </div>

          <div className="grid grid-cols-2 items-center gap-2">
            <Button
              onClick={handleDeleteButton}
              type="button"
              className="max-w-none bg-transparent text-primary-800 transition-all hover:bg-black-base/5"
            >
              {t('delete')}
            </Button>
            <Button onClick={handleSaveButton} type="button" className="max-w-none">
              {t('save')}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
