import { Button, Icons, Input, Label, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Spinner from '@/components/atoms/spinner'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import type { Funnel } from '@/services/funnels/funnels-contract'
import { useDeleteFunnelMutation } from '@/services/funnels/use-funnel-mutation'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { removeWhitespaces } from '@/utils/format-remove-whites-spaces'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'

export type DeleteFunnelModalProps = {
  funnel: Funnel
}

export const DeleteFunnelModal = NiceModal.create(({ funnel }: DeleteFunnelModalProps) => {
  const { t: translations } = useTranslation()
  const t = translations('Funnels.Delete', { returnObjects: true })
  const { close, visible } = useSheet()
  const { projectSlug } = useRouterHook()
  const { mutate: mutateDelete, isPending } = useDeleteFunnelMutation()
  const [name, setName] = useState('')
  const [errors, setErrors] = useState('')

  const handleClose = () => {
    close()
    setErrors('')
  }

  const deleteFunnel = () => {
    mutateDelete(
      {
        projectSlug,
        funnelSlug: funnel.path,
      },
      {
        onSuccess() {
          triggerGTagEvent('click', {
            event_label: 'CTA delete',
            event_category: 'funnels',
          })
          appToast.success({
            title: t.Toast.title,
            description: t.Toast.description,
          })
          handleClose()
          return
        },
      },
    )
  }

  return (
    <Modal.Root open={visible} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
        <Modal.Content className="gap-8">
          <div>
            <Icons.Dump />
          </div>
          <Modal.Title>{t.title}</Modal.Title>
          <Modal.Description>{t.subtitle}</Modal.Description>
          <div className="mt-8 w-full">
            <Modal.Description asChild>
              <Label htmlFor="name">
                {t.text.replace('{name}', removeWhitespaces(funnel?.name || ''))}
              </Label>
            </Modal.Description>
            <Input.Field
              id="name"
              className="mt-4"
              placeholder={t.inputPlaceholder}
              onChange={(e) => setName(e.target.value)}
            />
            {errors && (
              <p className="mt-[15px] font-inter font-semibold text-[17px] text-red-800">
                {errors}
              </p>
            )}
          </div>
          <div className="mt-8 flex justify-between gap-4">
            <Modal.Cancel>
              <Button
                onClick={handleClose}
                className="w-full min-w-[160px] max-w-[160px]"
                size="large"
                variant="outlined"
              >
                {t.cancel}
              </Button>
            </Modal.Cancel>
            <Button
              size="large"
              className={cn('w-full min-w-[160px] max-w-[160px]', {
                'hover:bg-gray-100':
                  removeWhitespaces(name) !== removeWhitespaces(funnel?.name || '') || isPending,
              })}
              colorScheme="red"
              disabled={
                removeWhitespaces(name) !== removeWhitespaces(funnel?.name || '') || isPending
              }
              onClick={deleteFunnel}
            >
              {isPending ? <Spinner className="h-5 w-5" /> : t.delete}
            </Button>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
