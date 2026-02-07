import { Button, Icons, Input, Label, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import { useDeleteDomainMutation } from '@/services/domains/use-domain-mutation'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { removeWhitespaces } from '@/utils/formats'

export const DeleteDomainModal = NiceModal.create(
  ({ domainId, name }: { domainId: string; name: string }) => {
    const { visible, close } = useSheet()
    const { t: translations } = useTranslation()
    const t = translations('Domains.Delete', {
      returnObjects: true,
    })
    const navigate = useNavigate()

    const { orgSlug } = useRouterHook()
    const [nameConfirm, setNameConfirm] = useState('')
    const { mutateAsync: deleteDomain, isPending } = useDeleteDomainMutation()

    const handleDeleteDomain = async () => {
      try {
        await deleteDomain({ domainId })
        appToast.success({
          title: t.Toast.title,
          description: t.Toast.description,
        })
        void navigate({
          to: `/${orgSlug}/creator/domains`,
        })
        close()
      } catch (error: any) {
        appToast.error({
          title: t.Toast.title,
          description: error.message,
        })
      }
    }

    return (
      <Modal.Root open={visible} onOpenChange={close}>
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
                    &apos;{removeWhitespaces(name)}&apos;
                  </span>{' '}
                  {t.text2}
                </Label>
              </Modal.Description>
              <Input.Field
                id="name"
                className="mt-4"
                placeholder={t.inputPlaceholder}
                onChange={(e) => setNameConfirm(e.target.value)}
              />
            </div>
            <div className="mt-8 flex justify-between gap-4">
              <Modal.Cancel>
                <Button
                  onClick={close}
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
                  className={cn('w-full min-w-[160px] max-w-[160px]')}
                  colorScheme="red"
                  disabled={removeWhitespaces(nameConfirm) !== removeWhitespaces(name) || isPending}
                  isLoading={isPending}
                  onClick={handleDeleteDomain}
                >
                  {t.delete}
                </Button>
              </Modal.Action>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
