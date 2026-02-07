import { Button, Input, Label, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import { useCreateFlowMutation } from '@/services/flows/use-flow-mutation'
import { appToast } from '@/shared/ui/toast'

export const CreateAutomationModal = NiceModal.create(() => {
  const { visible, close } = useSheet()

  const navigate = useNavigate()
  const { orgSlug, projectSlug } = useRouterHook()
  const { t: translations } = useTranslation()
  const t = translations('Automations', {
    returnObjects: true,
  })
  const tToast = translations('CreateWorkflow.Body.Toast', {
    returnObjects: true,
  })

  const { projectId } = useRouterHook()
  const { mutateAsync } = useCreateFlowMutation()

  const schema = z.object({
    name: z.string().nonempty('Nome obrigatório'),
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

  const onSubmit = handleSubmit(async (data) => {
    await mutateAsync(
      {
        name: data.name,
        projectId: projectId,
      },
      {
        onSuccess: (data) => {
          appToast.success({
            title: tToast.title,
            description: tToast.description,
          })

          handleClose()
          void navigate({
            to: `/${orgSlug}/creator/automations/${projectSlug}/${data.id}/editor`,
          })
        },
      },
    )
  })

  const isEmptyName = watch('name')

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
        <Modal.Content className="flex w-full max-w-[640px] gap-2 px-10 pt-10 pb-[64px]">
          <Modal.Title className="-tracking-[0.48px] font-semibold text-2xl text-black-base leading-[120%]">
            {t.Drawer.title}
          </Modal.Title>
          <form onSubmit={onSubmit} className="flex h-full flex-col gap-16 pt-14">
            <div className="flex flex-col gap-4">
              <Label htmlFor="name" className="font-medium text-sm">
                {t.Drawer.name}
              </Label>
              <Input.Field
                {...register('name')}
                id="name"
                placeholder={t.Drawer.placeholderName}
                error={'name' in errors}
              />
            </div>
            <div className="mt-auto flex w-full flex-row items-center gap-4">
              <Button
                type="button"
                variant="outlined"
                size="large"
                className="font-manrope text-[13px] text-black-base"
                onClick={handleClose}
              >
                {t.Drawer.cancel}
              </Button>
              <Button type="submit" variant="solid" size="large" disabled={!isEmptyName}>
                {t.Drawer.create}
              </Button>
            </div>
          </form>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
