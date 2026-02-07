import type { CreateLeadManualBody } from '@clickmax/crm-sdk'
import { Button, Icons, Input, Label, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import LeadSchema from '@/schemas/lead'
import { useCreateLeadsMutation } from '@/services/crm/use-crm-mutation'
import { appToast } from '@/shared/ui/toast'

export const CreateLeadModal = NiceModal.create(() => {
  const { visible, close } = useSheet()

  const navigate = useNavigate()

  const { t: translations } = useTranslation()
  const t = translations('Leads.Body.CreateContact', {
    returnObjects: true,
  })

  const { orgSlug } = useRouterHook()
  const { mutateAsync: createLeads } = useCreateLeadsMutation()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(LeadSchema.create),
    mode: 'all',
  })

  const email = watch('email') ?? ''
  const telephone = watch('telephone') ?? ''

  const handleClose = () => {
    close()
    reset()
  }

  const onSubmit = handleSubmit(async (data) => {
    const payload = {
      name: `${data.firstName} ${data.lastName}`.trim(),
      email: data.email,
      telephone: data.telephone,
      tagIds: data.tagIds,
    }

    await createLeads(payload as CreateLeadManualBody, {
      onSuccess: (res) => {
        appToast.success({
          title: t.Toast.title,
          description: t.Toast.description,
        })

        handleClose()

        void navigate({
          to: `/${orgSlug}/leads/${res.leadId}/new`,
        })
      },
    })
  })

  const isDisabledToCreate = () => {
    return telephone.length < 8 || email.trim() === ''
  }

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
        <Modal.Content className="flex w-full max-w-[640px] flex-col items-start sm:max-w-[490px]">
          <div className="flex w-full flex-col">
            <div className="mb-6 flex w-full justify-between">
              <Modal.Title className="font-bold text-[32px]">{t.title}</Modal.Title>
              <button type="button" onClick={handleClose}>
                <Icons.Close width={10} height={10} className="stroke-gray-500" />
              </button>
            </div>
            <div className="h-[1px] w-full bg-[#edefef]" />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void onSubmit(e)
            }}
            className="flex h-full w-full flex-col"
          >
            <h6 className="py-6 font-bold text-lg">{t.basicsInformations}</h6>
            <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2">
              <div className="flex w-full flex-col gap-2">
                <Label htmlFor="firstName" className="font-semibold text-sm">
                  {t.name}
                </Label>
                <Input.Field
                  {...register('firstName')}
                  id="firstName"
                  placeholder={t.name}
                  version="simple"
                  error={'firstName' in errors}
                />
              </div>
              <div className="flex w-full flex-col gap-2">
                <Label htmlFor="lastName" className="font-semibold text-sm">
                  {t.lastName}
                </Label>
                <Input.Field
                  {...register('lastName')}
                  id="lastName"
                  placeholder={t.lastName}
                  version="simple"
                  error={'lastName' in errors}
                />
              </div>
              <div className="flex w-full flex-col gap-2">
                <Label htmlFor="email" className="font-semibold text-sm">
                  {t.email}
                </Label>
                <Input.Field
                  {...register('email')}
                  id="email"
                  placeholder={t.emailPlaceholder}
                  version="simple"
                  error={'email' in errors}
                />
              </div>
              <div className="flex w-full flex-col gap-2">
                <Label htmlFor="telephone" className="font-semibold text-sm">
                  {t.telephone}
                </Label>
                <Input.Pattern
                  {...register('telephone')}
                  id="telephone"
                  name="telephone"
                  type="text"
                  error={'telephone' in errors}
                  placeholder="+55 00 00000-0000"
                  format="+55 ## #####-####"
                  value={telephone}
                  onChange={(event) => {
                    setValue('telephone', event.target.value ?? '')
                  }}
                  version="simple"
                />
              </div>
            </div>
            <div className="mt-8 flex w-full items-center justify-end gap-4">
              <Button
                type="submit"
                size="small"
                disabled={isDisabledToCreate()}
                className="px-[30.5px]"
              >
                {t.add}
              </Button>
            </div>
          </form>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
