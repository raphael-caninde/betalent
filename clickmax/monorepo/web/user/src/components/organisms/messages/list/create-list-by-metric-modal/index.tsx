import { Button, Input, Label, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { X } from '@phosphor-icons/react'
import { useNavigate } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import type { MessageMetricsType } from '@/constants/message-metrics'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import ListsSchema from '@/schemas/lists'
import { useCreateListByMessageAndMetricMutation } from '@/services/crm/use-crm-mutation'
import { appToast } from '@/shared/ui/toast'

interface CreateListByMetricModalProps {
  metricName: MessageMetricsType
  metricCount: number
  messageId: string
  messageName?: string
}

export const CreateListByMetricModal = NiceModal.create(
  ({ metricName, metricCount, messageId, messageName }: CreateListByMetricModalProps) => {
    const { t: translations } = useTranslation()
    const t = translations('Messages.CreateListByMetricModal', { returnObjects: true })

    const { orgSlug } = useRouterHook()
    const navigate = useNavigate()
    const { visible, close } = useSheet()

    const { mutateAsync: createList, isPending: isCreatingList } =
      useCreateListByMessageAndMetricMutation()

    const isPending = isCreatingList

    const {
      register,
      handleSubmit,
      reset,
      watch,
      formState: { errors },
    } = useForm({
      resolver: zodResolver(ListsSchema.create),
      mode: 'all',
    })

    const name = watch('name')

    const onSubmit = handleSubmit(async (data) => {
      const payload = {
        messageId,
        metric: metricName,
        tag: `[${messageName ?? ''}][${t.TagPayload[metricName]}]`,
        name: data.name,
      }

      await createList(payload, {
        onSuccess: (data) => {
          appToast.success({
            title: t.Toast.successTitle,
            description: t.Toast.successDescription,
          })

          void navigate({
            to: `/${orgSlug}/leads/lists/${data.listId}/new`,
          })

          handleClose()
        },
        onError: () => {
          appToast.error({
            title: t.Toast.errorTitle,
            description: t.Toast.errorDescription,
          })
        },
      })
    })

    const handleClose = () => {
      close()
      reset()
    }

    return (
      <Modal.Root open={visible} onOpenChange={handleClose}>
        <Modal.Portal>
          <Modal.Overlay onClick={handleClose} />
          <Modal.Content className="flex w-full max-w-[80%] flex-col items-center justify-start rounded-3xl sm:min-w-[640px] sm:max-w-[640px]">
            <Modal.Title className="z-10 mb-[30px] flex w-full flex-col items-center justify-between border-[#E6E6E6] border-b pb-6">
              <X
                size={24}
                color="#989EA4"
                onClick={handleClose}
                className="mb-5 cursor-pointer self-end"
              />
              <p className="-tracking-[0.5%] w-full text-start font-bold font-plus-jakarta-sans text-[32px] leading-[120%]">
                {t.title}
              </p>
            </Modal.Title>

            <form onSubmit={onSubmit} className="flex w-full flex-col items-center justify-between">
              <div className="z-10 mb-[30px] flex w-full flex-col items-start justify-center">
                <Label
                  htmlFor="name"
                  className="mb-2 font-inter font-semibold text-[#565C61] text-base leading-[150%]"
                >
                  {t.nameLabel}
                </Label>
                <Input.Field
                  id="name"
                  placeholder={t.namePlaceholder}
                  {...register('name')}
                  error={'name' in errors}
                  version="simple"
                  className="min-h-14 w-full"
                />
              </div>

              <div className="mb-[30px] flex w-full items-center justify-start gap-3 rounded-2xl border border-[#00AEFF] p-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 right-0 z-0 flex min-h-full min-w-full rounded-3xl bg-gradient-to-r from-transparent to-white"
                />
                <Icons.InfoCircle width={18} height={18} stroke="#00AEFF" />
                <div className="z-10 flex items-center justify-start gap-1">
                  <p className="font-inter font-normal text-[#3A3D41] text-sm leading-[140%]">
                    {t.description1}
                  </p>
                  <p className="font-bold font-inter text-[#3A3D41] text-sm leading-[140%]">
                    {metricCount > 0
                      ? translations('Messages.CreateListByMetricModal.contacts', {
                          count: metricCount,
                        })
                      : translations('Messages.CreateListByMetricModal.contact', {
                          count: metricCount,
                        })}
                  </p>
                  <p className="font-inter font-normal text-[#3A3D41] text-sm leading-[140%]">
                    {t.description2}
                  </p>
                </div>
              </div>

              <div className="z-10 flex w-full items-center justify-end gap-4">
                <Button
                  onClick={handleClose}
                  variant="outlined"
                  className="w-full min-w-[92px] max-w-[92px]"
                >
                  {t.cancel}
                </Button>
                <Button
                  type="submit"
                  isLoading={isPending}
                  disabled={!name || name?.length < 3}
                  className="w-full min-w-[92px] max-w-[92px]"
                >
                  {t.save}
                </Button>
              </div>
            </form>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
