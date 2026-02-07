import { Button, Icons, Input, Label, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import { useEditDomainMutation } from '@/services/domains/use-domain-mutation'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { removeWhitespaces } from '@/utils/formats'

export const UnlinkDomainModal = NiceModal.create(
  ({ domainId, pageId, name }: { domainId: string; pageId: string | null; name: string }) => {
    const { visible, close } = useSheet()
    const { t: translations } = useTranslation()
    const t = translations('Domains.Unlink', {
      returnObjects: true,
    })

    const { orgSlug } = useRouterHook()

    const navigate = useNavigate()

    const [nameConfirm, setNameConfirm] = useState('')

    const { mutateAsync: editDomain, isPending } = useEditDomainMutation()

    const unlinkDomain = async () => {
      await editDomain(
        { domainId, pageId, projectId: null },
        {
          onSuccess: () => {
            appToast.success({
              title: t.Toast.title,
              description: t.Toast.description,
            })
            close()
            void navigate({
              to: `/${orgSlug}/creator/domains`,
            })
          },
        },
      )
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
                    &#39;{removeWhitespaces(name)}&#39;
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
                  isLoading={
                    removeWhitespaces(nameConfirm) !== removeWhitespaces(name) || isPending
                  }
                  onClick={() => void unlinkDomain()}
                >
                  {t.unlink}
                </Button>
              </Modal.Action>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
