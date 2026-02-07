import { Button, Input, Modal } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import * as IconPhosphor from '@phosphor-icons/react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import IconsAtoms from '@/components/atoms/icons'
import { useSheet } from '@/hook/use-sheet'

// interface SharedNameModalProps {
//   id: string
//   name: string
// }

export const SharedNameModal = NiceModal.create(() => {
  const { visible, close } = useSheet()
  const modal = useModal()

  const { t: translations } = useTranslation()
  const t = translations('Project.Imported', { returnObjects: true })

  const handleClose = () => {
    close()
    modal.remove()
  }

  const { register, handleSubmit } = useForm<{ name: string }>({
    resolver: zodResolver(
      z.object({
        name: z.string(),
      }),
    ),
  })

  const onSubmit = () => {}

  return (
    <Modal.Root open={visible} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
        <Modal.Content className="min-w-[640px]">
          <form onSubmit={handleSubmit(onSubmit)} className="w-full">
            <div className="flex w-full flex-col gap-5">
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <p className="text-start font-bold text-base text-black-base">
                    {t.SharedNameModal.title}
                  </p>
                  <button onClick={handleClose} type="button">
                    <IconPhosphor.X width={24} height={24} className="text-[#989EA4]" />
                  </button>
                </div>

                <Modal.Description className="w-[90%] text-start">
                  <p className="font-medium text-black-base/60 tracking-wide">
                    {t.SharedNameModal.description}
                  </p>
                </Modal.Description>
              </div>

              <div className="relative flex w-full">
                <Input.Field
                  {...register('name')}
                  placeholder={t.SharedNameModal.placeholder}
                  className="rounded-lg pl-9"
                />
                <IconsAtoms.FolderV2 className="-translate-y-1/2 absolute top-1/2 left-3 size-4" />
              </div>

              <div className="flex w-full justify-end gap-4 text-[#1F2123] text-sm">
                <Modal.Action>
                  <Button
                    className="min-w-[152px] bg-[#000000]/[.04]"
                    type="button"
                    variant="ghost"
                  >
                    {t.SharedNameModal.cancel}
                  </Button>
                </Modal.Action>

                <Button className="min-w-[152px]" type="submit">
                  {t.SharedNameModal.create}
                </Button>
              </div>
            </div>
          </form>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
