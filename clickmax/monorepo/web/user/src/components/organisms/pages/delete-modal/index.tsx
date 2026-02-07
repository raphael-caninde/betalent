import { Button, Icons, Input, Label, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Spinner from '@/components/atoms/spinner'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import { useDeletePageMutation } from '@/services/pages/use-pages-mutation'
import { useShowPageQuery } from '@/services/pages/use-pages-query'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { removeWhitespaces } from '@/utils/format-remove-whites-spaces'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'

export type DeletePageModalProps = {
  pageSlug: string
  projectSlug: string
}

export const DeletePageModal = NiceModal.create(
  ({ pageSlug, projectSlug }: DeletePageModalProps) => {
    const { t: translations } = useTranslation()
    const t = translations('Pages.Delete', { returnObjects: true })

    const [name, setName] = useState('')
    const [isExcludable, setIsExcludable] = useState(false)
    const [errors, setErrors] = useState('')

    const { close, visible } = useSheet()

    const navigate = useNavigate()

    const { orgSlug } = useRouterHook()

    const { data } = useShowPageQuery({
      pageSlug,
      projectSlug,
    })

    const { mutate: mutateDelete, isPending, isSuccess } = useDeletePageMutation()

    const handleClose = () => {
      close()
      setErrors('')
    }

    useEffect(() => {
      setIsExcludable(data?.canDelete || false)
    }, [data?.canDelete])

    const deletePage = () => {
      if (isExcludable) {
        mutateDelete({
          projectSlug,
          pageSlug,
        })

        void navigate({ to: `/${orgSlug}/creator/pages` })
      } else {
        setErrors(t.errorDelete)
      }
    }

    useEffect(() => {
      if (isSuccess) {
        triggerGTagEvent('click', {
          event_label: 'CTA delete',
          event_category: 'pages',
        })
        appToast.success({
          title: t.Toast.title,
          description: t.Toast.description,
        })
        handleClose()
        return
      }
    }, [isSuccess])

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
                  {t.title1}{' '}
                  <span className="whitespace-pre-wrap break-words font-bold text-sm leading-5">
                    &apos;{removeWhitespaces(data?.name || '')}&apos;
                  </span>{' '}
                  {t.title2}
                </Label>
              </Modal.Description>
              <Input.Field
                id="name"
                className="mt-4"
                placeholder={t.inputPlaceholder}
                onChange={(e) => setName(e.target.value)}
              />
              {!isExcludable && errors && (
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
                    removeWhitespaces(name) !== removeWhitespaces(data?.name || '') || isPending,
                })}
                colorScheme="red"
                disabled={
                  removeWhitespaces(name) !== removeWhitespaces(data?.name || '') || isPending
                }
                onClick={deletePage}
              >
                {isPending ? <Spinner className="h-5 w-5" /> : t.delete}
              </Button>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
