import { Button, Icons, Input, Label, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Spinner from '@/components/atoms/spinner'
import { useSheet } from '@/hook/use-sheet'
import type { Cloaker } from '@/services/cloakers/cloakers-contracts'
import { useDeleteCloakerMutation } from '@/services/cloakers/use-cloaker-mutation'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { removeWhitespaces } from '@/utils/formats'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'

export const DeleteCloakerModal = NiceModal.create(({ cloaker }: { cloaker: Cloaker }) => {
  {
    const { t: translations } = useTranslation()
    const t = translations('Cloakers.Delete', { returnObjects: true })

    const [name, setName] = useState('')

    const { mutate: deleteCloaker, isPending } = useDeleteCloakerMutation()

    const { visible, close } = useSheet()

    const handleClose = () => {
      triggerGTagEvent('click', {
        event_label: 'CTA Cancelar',
        event_category: 'cloakers',
      })

      close()
    }

    const deletePage = () => {
      deleteCloaker(
        {
          projectSlug: cloaker?.projectSlug,
          cloakerRoute: cloaker?.route,
        },
        {
          onSuccess: () => {
            triggerGTagEvent('click', {
              event_label: 'CTA remover',
              event_category: 'cloakers',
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
          <Modal.Overlay />
          <Modal.Content className="gap-8">
            <div>
              <Icons.Dump />
            </div>
            <Modal.Title>{t.title}</Modal.Title>
            <Modal.Description>{t.subtitle}</Modal.Description>
            <div className="mt-8 w-full">
              <Modal.Description asChild>
                <Label htmlFor="name">
                  {t.text1}{' '}
                  <span className="whitespace-pre-wrap break-words font-bold text-sm leading-5">
                    {removeWhitespaces(cloaker?.name)}
                  </span>{' '}
                  {t.text2}
                </Label>
              </Modal.Description>
              <Input.Field
                id="name"
                className="mt-4"
                placeholder={t.inputPlaceholder}
                onChange={(e) => setName(e.target.value)}
              />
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
              <Modal.Action>
                <Button
                  size="large"
                  className={cn('w-full min-w-[160px] max-w-[160px]', {
                    'hover:bg-gray-100':
                      removeWhitespaces(name) !== removeWhitespaces(cloaker?.name),
                  })}
                  colorScheme="red"
                  disabled={removeWhitespaces(name) !== removeWhitespaces(cloaker?.name)}
                  onClick={() => void deletePage()}
                >
                  {isPending ? <Spinner className="h-5 w-5" /> : t.delete}
                </Button>
              </Modal.Action>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  }
})
