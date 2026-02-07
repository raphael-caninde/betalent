import { Button, Icons, Input, Label, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import ListsSchema from '@/schemas/lists'
import { useCreateListMutation } from '@/services/crm/use-crm-mutation'
import { appToast } from '@/shared/ui/toast'
import { leadsDrawerFiltersActions } from '@/store/ducks/leads-drawer-filters'

interface CreateListModalProps {
  redirectToNewList?: boolean
}

export const CreateListModal = NiceModal.create(
  ({ redirectToNewList = true }: CreateListModalProps) => {
    const { visible, close } = useSheet()

    const navigate = useNavigate()

    const { t: translations } = useTranslation()
    const t = translations('Lists.CreateList', {
      returnObjects: true,
    })

    const { orgSlug } = useRouterHook()

    const { mutateAsync: createList } = useCreateListMutation()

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

    const handleClose = () => {
      close()
      reset()
    }

    const onSubmit = handleSubmit(async (data) => {
      const newData = {
        name: data.name,
        description: data?.description || '',
        favorite: false,
        filter: {},
      }

      await createList(newData, {
        onSuccess: (res) => {
          appToast.success({
            title: t.Toast.title,
            description: t.Toast.description,
          })
          leadsDrawerFiltersActions.reset()

          if (redirectToNewList) {
            void navigate({
              to: `/${orgSlug}/leads/lists/${res.id}/new`,
            })
          }

          handleClose()
        },
      })
    })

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
              <div className="flex w-full flex-col gap-2 pt-6">
                <Label htmlFor="name" className="font-semibold text-sm">
                  {t.name}
                </Label>
                <Input.Field
                  {...register('name')}
                  id="name"
                  placeholder={t.name}
                  version="simple"
                  error={'name' in errors}
                />
              </div>
              <div className="mt-8 flex max-h-10 w-full items-center justify-end gap-4">
                <Button
                  size="small"
                  type="button"
                  variant="outlined"
                  className="flex max-h-10 items-center border-[#f8f9fa] px-4 py-[15px]"
                  onClick={close}
                >
                  {t.cancel}
                </Button>
                <Button
                  type="submit"
                  size="small"
                  disabled={!name || name?.length < 3}
                  className="flex max-h-10 items-center px-6 py-[15px]"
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
