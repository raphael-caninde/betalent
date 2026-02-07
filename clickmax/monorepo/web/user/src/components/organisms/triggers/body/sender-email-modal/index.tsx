import { Button, Input, Label, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import Icons from '@/components/atoms/icons'
import { useSheet } from '@/hook/use-sheet'
import { useCreateSignatureMutation } from '@/services/hermes/use-hermes-mutation'
import { appToast } from '@/shared/ui/toast'

interface SenderEmailModalProps {
  domainId: string
  domainName?: string
}

export const SenderEmailModal = NiceModal.create(
  ({ domainId, domainName }: SenderEmailModalProps) => {
    const { visible, close } = useSheet()

    const { t: translations } = useTranslation()
    const t = translations('Triggers.Tabs.Email.Modals.SenderEmailModal', { returnObjects: true })

    const { mutateAsync: createSignature, isPending } = useCreateSignatureMutation()

    const schema = z.object({
      name: z.string().nonempty('Campo obrigatório'),
      email: z
        .string()
        .nonempty('Campo obrigatório')
        .regex(
          /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/,
          'Insira apenas a parte antes do @ (sem domínio)',
        ),
    })

    const {
      register,
      handleSubmit,
      watch,
      reset,
      formState: { errors },
    } = useForm({
      resolver: zodResolver(schema),
      mode: 'all',
    })

    const handleClose = () => {
      close()
      reset()
    }

    const onSubmit = handleSubmit(async (payload) => {
      await createSignature(
        {
          domainId: domainId,
          name: payload.name,
          fromEmail: `${payload.email}@${domainName}`,
        },
        {
          onSuccess() {
            appToast.success({
              title: t.successTitle,
              description: t.successDescription,
            })
            handleClose()
          },
        },
      )
    })

    return (
      <Modal.Root open={visible} onOpenChange={close}>
        <Modal.Portal>
          <Modal.Overlay onClick={handleClose} />
          <Modal.Content className="flex w-full max-w-[640px] p-10">
            <div className="mb-4 flex w-full flex-row-reverse">
              <Icons.Close
                width={24}
                height={24}
                className="min-h-6 min-w-6 cursor-pointer stroke-[#989EA3]"
                onClick={close}
              />
            </div>

            <Modal.Title className="-tracking-[0.16px] mb-6 w-full text-start font-bold font-plus-jakarta-sans text-[32px] text-neutral-900 leading-[120%]">
              {t.title}
            </Modal.Title>

            <hr className="mb-[30px] h-[1px] w-full border-neutral-200 border-b" />

            <form onSubmit={onSubmit} className="flex h-full min-w-full flex-col">
              <div className="mb-[30px] flex flex-col gap-2">
                <Label
                  htmlFor="name"
                  className="font-inter font-semibold text-[#565C61] text-base leading-[150%]"
                >
                  {t.nameLabel}
                </Label>
                <Input.Field
                  {...register('name')}
                  id="name"
                  placeholder={t.namePlaceholder}
                  error={'name' in errors}
                />
                <p className="font-inter font-normal text-[#989EA4] text-xs leading-[150%]">
                  {t.nameDescription}
                </p>
              </div>
              <div className="relative mb-[30px] flex flex-col gap-2">
                <Label
                  htmlFor="email"
                  className="font-inter font-semibold text-[#565C61] text-base leading-[150%]"
                >
                  {t.emailLabel}
                </Label>
                <Input.Field
                  {...register('email')}
                  id="email"
                  placeholder={t.emailPlaceholder}
                  error={'email' in errors}
                />
                <p className="absolute top-12 right-6 font-inter font-normal text-base text-neutral-900 leading-[150%]">
                  @{domainName}
                </p>
                <p className="font-inter font-normal text-[#989EA4] text-xs leading-[150%]">
                  {t.emailDescription}
                </p>
              </div>
              <div className="flex w-full items-center justify-end gap-4">
                <Button
                  type="button"
                  variant="outlined"
                  className="font-manrope text-[13px] text-black-base"
                  onClick={handleClose}
                >
                  {t.cancel}
                </Button>
                <Button
                  type="submit"
                  variant="solid"
                  disabled={
                    !!errors.name ||
                    !watch('name') ||
                    !!errors.email ||
                    !watch('email') ||
                    isPending
                  }
                  className="font-manrope text-[13px]"
                >
                  {t.add}
                </Button>
              </div>
            </form>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
